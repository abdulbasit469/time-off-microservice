import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

type Key = string;

@Injectable()
export class MockHcmService {
  private balances = new Map<Key, number>();

  private toKey(employeeId: string, locationId: string): Key {
    return `${employeeId}::${locationId}`;
  }

  getBalance(employeeId: string, locationId: string): number {
    const key = this.toKey(employeeId, locationId);
    if (!this.balances.has(key)) {
      throw new NotFoundException('Balance not found in HCM');
    }
    return this.balances.get(key)!;
  }

  setBalance(employeeId: string, locationId: string, availableDays: number): void {
    if (availableDays < 0) {
      throw new BadRequestException('availableDays cannot be negative');
    }
    this.balances.set(this.toKey(employeeId, locationId), availableDays);
  }

  reserveTime(employeeId: string, locationId: string, requestedDays: number): { ok: boolean; reason?: string } {
    const key = this.toKey(employeeId, locationId);
    const current = this.balances.get(key);
    if (current === undefined) {
      return { ok: false, reason: 'INVALID_DIMENSIONS' };
    }
    if (requestedDays > current) {
      return { ok: false, reason: 'INSUFFICIENT_BALANCE' };
    }
    this.balances.set(key, current - requestedDays);
    return { ok: true };
  }

  replaceAll(items: Array<{ employeeId: string; locationId: string; availableDays: number }>): void {
    const next = new Map<Key, number>();
    for (const item of items) {
      if (item.availableDays < 0) {
        throw new BadRequestException('availableDays cannot be negative');
      }
      next.set(this.toKey(item.employeeId, item.locationId), item.availableDays);
    }
    this.balances = next;
  }
}
