import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { TimeOffController } from './time-off/time-off.controller';
import { TimeOffService } from './time-off/time-off.service';
import { TimeOffBalance } from './time-off/entities/time-off-balance.entity';
import { TimeOffRequest } from './time-off/entities/time-off-request.entity';
import { MockHcmController } from './mock-hcm/mock-hcm.controller';
import { MockHcmService } from './mock-hcm/mock-hcm.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'time-off.sqlite',
      entities: [TimeOffBalance, TimeOffRequest],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([TimeOffBalance, TimeOffRequest]),
  ],
  controllers: [TimeOffController, MockHcmController],
  providers: [TimeOffService, MockHcmService],
})
export class AppModule {}
