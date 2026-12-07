import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

import { BuildingsModule } from './buildings/buildings.module';
import { UnitsModule } from './units/units.module';
import { ResidentsModule } from './residents/residents.module';
import { OwnershipsModule } from './ownerships/ownerships.module';
import { AssignmentsModule } from './assignments/assignments.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { WorkOrdersModule } from './work-orders/work-orders.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { BookingsModule } from './bookings/bookings.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { EnvironmentalReportsModule } from './environmental-reports/environmental-reports.module';
import { SustainabilityReportsModule } from './sustainability-reports/sustainability-reports.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    BuildingsModule,
    UnitsModule,
    ResidentsModule,
    OwnershipsModule,
    AssignmentsModule,
    MaintenanceModule,
    WorkOrdersModule,
    FacilitiesModule,
    BookingsModule,
    AnnouncementsModule,
    EnvironmentalReportsModule,
    SustainabilityReportsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}