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
import { BookingsService } from './bookings.service'
import { CreateBookingDto } from './dto/create-booking.dto'

interface AuthedRequest {
  user: { userId: number; email: string; role: string }
}

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('spaces')
  findSpaces() {
    return this.bookingsService.findSpaces()
  }

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.userId, dto)
  }

  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.bookingsService.findMine(req.user.userId)
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll(@Query('spaceId') spaceId?: string) {
    return this.bookingsService.findAll(spaceId ? Number(spaceId) : undefined)
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: AuthedRequest) {
    return this.bookingsService.cancel(id, req.user)
  }
}