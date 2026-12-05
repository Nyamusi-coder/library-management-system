import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { BorrowStatus, Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto'
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto'
import { calculateFine, DEFAULT_FINE_RATE_PER_DAY } from './fine-calculator'

const LOAN_DAYS = 14
const MS_PER_DAY = 24 * 60 * 60 * 1000

const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.PENDING]: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
  [BorrowStatus.RETURNED]: [],
  [BorrowStatus.REJECTED]: [],
}

// Never include the user's password hash in API responses.
const INCLUDE = {
  book: true,
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.BorrowRequestInclude

function finePerDay(): number {
  const fromEnv = Number(process.env.FINE_RATE_PER_DAY)
  return Number.isFinite(fromEnv) && fromEnv > 0
    ? fromEnv
    : DEFAULT_FINE_RATE_PER_DAY
}

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
      select: { id: true },
    })
    if (books.length !== dto.bookIds.length) {
      const found = new Set(books.map((b) => b.id))
      const missing = dto.bookIds.filter((id) => !found.has(id))
      throw new NotFoundException(`Books not found: ${missing.join(', ')}`)
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: dto.bookIds },
        status: {
          in: [BorrowStatus.PENDING, BorrowStatus.APPROVED, BorrowStatus.BORROWED],
        },
      },
      select: { bookId: true },
    })
    if (open.length > 0) {
      throw new ConflictException(
        `You already have an open request for book(s): ${open
          .map((r) => r.bookId)
          .join(', ')}`,
      )
    }

    return this.prisma.$transaction(
      dto.bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId },
          include: INCLUDE,
        }),
      ),
    )
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: INCLUDE,
      orderBy: { requestedAt: 'desc' },
    })
  }

  findAll(status?: string) {
    if (status && !Object.values(BorrowStatus).includes(status as BorrowStatus)) {
      throw new BadRequestException(
        `status must be one of: ${Object.values(BorrowStatus).join(', ')}`,
      )
    }
    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : {},
      include: INCLUDE,
      orderBy: { requestedAt: 'desc' },
    })
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } })
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`)

    if (!ALLOWED_TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change status from ${request.status} to ${dto.status}`,
      )
    }

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status }

    if (dto.status === BorrowStatus.BORROWED) {
      const book = await this.prisma.book.findUniqueOrThrow({
        where: { id: request.bookId },
      })
      const out = await this.prisma.borrowRequest.count({
        where: { bookId: request.bookId, status: BorrowStatus.BORROWED },
      })
      if (out >= book.totalCopies) {
        throw new ConflictException('No copies of this book are available')
      }
      data.dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(Date.now() + LOAN_DAYS * MS_PER_DAY)
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = new Date()
      data.returnedAt = returnedAt
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, finePerDay())
        : 0
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: INCLUDE,
    })
  }
}