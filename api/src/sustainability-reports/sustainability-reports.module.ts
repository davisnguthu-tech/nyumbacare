import { Module } from '@nestjs/common';

import { SustainabilityReportsService } from './sustainability-reports.service';
import { SustainabilityReportsController } from './sustainability-reports.controller';

@Module({
  controllers: [SustainabilityReportsController],
  providers: [SustainabilityReportsService],
})
export class SustainabilityReportsModule {}