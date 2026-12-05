import { BorrowStatus } from '@prisma/client'
import { IsDateString, IsEnum, IsOptional } from 'class-validator'

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus

  // Optional: only used when moving to BORROWED. Defaults to 14 days from now.
  @IsOptional()
  @IsDateString()
  dueDate?: string
}