import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { BatchSyncBalanceDto } from './dto/batch-sync-balance.dto';
import { CreateTimeOffRequestDto } from './dto/create-time-off-request.dto';
import { TimeOffService } from './time-off.service';

@Controller()
export class TimeOffController {
  constructor(private readonly timeOffService: TimeOffService) {}

  @Get('balances/:employeeId/:locationId')
  getBalance(@Param('employeeId') employeeId: string, @Param('locationId') locationId: string) {
    return this.timeOffService.getBalance(employeeId, locationId);
  }

  @Post('balances/sync')
  syncBatch(@Body() dto: BatchSyncBalanceDto) {
    return this.timeOffService.syncBatch(dto);
  }

  @Post('requests')
  createRequest(@Body() dto: CreateTimeOffRequestDto) {
    return this.timeOffService.createRequest(dto);
  }
}
