import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { IsNumber, IsString } from 'class-validator';
import { MockHcmService } from './mock-hcm.service';

class SetMockBalanceDto {
  @IsString()
  employeeId: string;

  @IsString()
  locationId: string;

  @IsNumber()
  availableDays: number;
}

@Controller('mock-hcm')
export class MockHcmController {
  constructor(private readonly mockHcmService: MockHcmService) {}

  @Get('balance')
  getBalance(@Query('employeeId') employeeId: string, @Query('locationId') locationId: string) {
    return {
      employeeId,
      locationId,
      availableDays: this.mockHcmService.getBalance(employeeId, locationId),
    };
  }

  @Post('balance')
  setBalance(@Body() dto: SetMockBalanceDto) {
    this.mockHcmService.setBalance(dto.employeeId, dto.locationId, dto.availableDays);
    return { ok: true };
  }
}
