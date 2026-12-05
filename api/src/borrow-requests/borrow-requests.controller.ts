import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { BorrowRequestsService } from './borrow-requests.service'
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto'
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto'

interface AuthedRequest {
  user: { userId: number; email: string; role: string }
}

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.userId, dto)
  }

  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.borrowRequestsService.findMine(req.user.userId)
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll(@Query('status') status?: string) {
    return this.borrowRequestsService.findAll(status)
  }

  @Patch(':id')
  @Roles('LIBRARIAN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.update(id, dto)
  }
}