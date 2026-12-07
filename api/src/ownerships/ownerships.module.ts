import { Module } from '@nestjs/common';
import { OwnershipsService } from './ownerships.service';
import { OwnershipsController } from './ownerships.controller';

@Module({
  providers: [OwnershipsService],
  controllers: [OwnershipsController]
})
export class OwnershipsModule {}
