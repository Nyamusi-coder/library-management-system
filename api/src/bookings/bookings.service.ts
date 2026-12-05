import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common'
import { BookingStatus, Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateBookingDto } from './dto/create-booking.dto'

const DEFAULT_SPACES = [
  { name: 'Study Room A', capacity: 4 },
  { name: 'Study Room B', capacity: 4 },
  { name: 'Group Discussion Room', capacity: 8 },
  { name: 'Computer Lab', capacity: 20 },
  { name: 'Quiet Reading Area', capacity: 12 },
]

// Never include the user's password hash in API responses.
const INCLUDE = {
  space: true,
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.BookingInclude

@Injectable()
export class BookingsService implements OnModuleInit {
  constructor(private prisma: PrismaService) {}

  // Make sure the bookable spaces exist, so no separate seed step is needed.
  async onModuleInit() {
    try {
      for (const space of DEFAULT_SPACES) {
        await this.prisma.space.upsert({
          where: { name: space.name },
          update: {},
          create: space,
        })
      }
    } catch (error) {
      console.error('Could not ensure default spaces exist:', error)
    }
  }

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } })
  }

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime)
    const end = new Date(dto.endTime)

    if (end <= start) {
      throw new BadRequestException('endTime must be after startTime')
    }
    if (start < new Date()) {
      throw new BadRequestException('A booking must start in the future')
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    })
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`)

    // Conflict check: same space, still confirmed, and the time ranges overlap.
    const clash = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: end },
        endTime: { gt: start },
      },
    })
    if (clash) {
      throw new ConflictException(
        'This space is already booked for part of that time',
      )
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime: start, endTime: end },
      include: INCLUDE,
    })
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: INCLUDE,
      orderBy: { startTime: 'asc' },
    })
  }

  findAll(spaceId?: number) {
    return this.prisma.booking.findMany({
      where: spaceId ? { spaceId } : {},
      include: INCLUDE,
      orderBy: { startTime: 'asc' },
    })
  }

  async cancel(id: number, user: { userId: number; role: string }) {
    const booking = await this.prisma.booking.findUnique({ where: { id } })
    if (!booking) throw new NotFoundException(`Booking ${id} not found`)

    if (user.role !== 'LIBRARIAN' && booking.userId !== user.userId) {
      throw new ForbiddenException('You can only cancel your own bookings')
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('This booking is already cancelled')
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: INCLUDE,
    })
  }
}