import { Module } from '@nestjs/common';

import { EnvironmentalReportsService } from './environmental-reports.service';
import { EnvironmentalReportsController } from './environmental-reports.controller';

@Module({
  controllers: [EnvironmentalReportsController],
  providers: [EnvironmentalReportsService],
})
export class EnvironmentalReportsModule {}