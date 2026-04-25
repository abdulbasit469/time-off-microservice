import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { TimeOffBalance } from './entities/time-off-balance.entity';
import { TimeOffRequest } from './entities/time-off-request.entity';
import { CreateTimeOffRequestDto } from './dto/create-time-off-request.dto';
import { BatchSyncBalanceDto } from './dto/batch-sync-balance.dto';
import { MockHcmService } from '../mock-hcm/mock-hcm.service';

@Injectable()
export class TimeOffService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly mockHcmService: MockHcmService,
    @InjectRepository(TimeOffBalance)
    private readonly balanceRepo: Repository<TimeOffBalance>,
    @InjectRepository(TimeOffRequest)
    private readonly requestRepo: Repository<TimeOffRequest>,
  ) {}

  async getBalance(employeeId: string, locationId: string) {
    const balance = await this.balanceRepo.findOneBy({ employeeId, locationId });
    if (!balance) {
      throw new NotFoundException('Balance not found');
    }
    return balance;
  }

  async syncBatch(dto: BatchSyncBalanceDto) {
    await this.dataSource.transaction(async (manager) => {
      await manager.clear(TimeOffBalance);
      const rows = dto.balances.map((item) =>
        manager.create(TimeOffBalance, {
          employeeId: item.employeeId,
          locationId: item.locationId,
          availableDays: item.availableDays,
        }),
      );
      await manager.save(rows);
    });
    this.mockHcmService.replaceAll(dto.balances);
    return { synced: dto.balances.length };
  }

  async createRequest(dto: CreateTimeOffRequestDto) {
    const existing = await this.balanceRepo.findOneBy({
      employeeId: dto.employeeId,
      locationId: dto.locationId,
    });

    if (!existing) {
      throw new NotFoundException('Balance does not exist for employee/location');
    }
    if (dto.requestedDays > existing.availableDays) {
      throw new UnprocessableEntityException('Insufficient local balance');
    }

    const hcmResult = this.mockHcmService.reserveTime(
      dto.employeeId,
      dto.locationId,
      dto.requestedDays,
    );
    if (!hcmResult.ok) {
      throw new BadRequestException(hcmResult.reason ?? 'HCM rejected request');
    }

    return this.dataSource.transaction(async (manager) => {
      const latest = await manager.findOne(TimeOffBalance, {
        where: { employeeId: dto.employeeId, locationId: dto.locationId },
      });
      if (!latest) {
        throw new NotFoundException('Balance missing during request processing');
      }
      if (dto.requestedDays > latest.availableDays) {
        throw new UnprocessableEntityException('Insufficient local balance during processing');
      }

      latest.availableDays -= dto.requestedDays;
      await manager.save(latest);

      const request = manager.create(TimeOffRequest, {
        employeeId: dto.employeeId,
        locationId: dto.locationId,
        requestedDays: dto.requestedDays,
        status: 'APPROVED',
      });
      return manager.save(request);
    });
  }
}
