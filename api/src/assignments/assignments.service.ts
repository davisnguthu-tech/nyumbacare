import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AssignmentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Interpret date-only values as midnight in Nairobi (UTC+3)
  private parseNairobiDate(dateString: string): Date {
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateString);

    const date = isDateOnly
      ? new Date(`${dateString}T00:00:00+03:00`)
      : new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(
        'Please provide a valid occupancy start date.',
      );
    }

    return date;
  }

  // Retrieve all occupancy records
  async findAll() {
    return this.prisma.unitAssignment.findMany({
      include: {
        resident: true,
        unit: {
          include: {
            building: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  // Retrieve occupancy history for one unit
  async findByUnit(unitId: number) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${unitId} was not found.`,
      );
    }

    return this.prisma.unitAssignment.findMany({
      where: { unitId },
      include: {
        resident: true,
        unit: {
          include: {
            building: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  // Register a new occupancy assignment
  async create(data: {
    residentId: number;
    unitId: number;
    occupancyType: string;
    monthlyRent?: number;
    startDate?: string;
  }) {
    const startDate = data.startDate
      ? this.parseNairobiDate(data.startDate)
      : new Date();

    return this.prisma.$transaction(
      async (transaction) => {
        const resident = await transaction.resident.findUnique({
          where: { id: data.residentId },
        });

        if (!resident) {
          throw new NotFoundException(
            `Resident with ID ${data.residentId} was not found.`,
          );
        }

        const unit = await transaction.unit.findUnique({
          where: { id: data.unitId },
        });

        if (!unit) {
          throw new NotFoundException(
            `Residential unit with ID ${data.unitId} was not found.`,
          );
        }

        if (unit.status === 'UNDER_MAINTENANCE') {
          throw new ConflictException(
            'This unit cannot be occupied while it is under maintenance.',
          );
        }

        const existingAssignment =
          await transaction.unitAssignment.findFirst({
            where: {
              unitId: data.unitId,
              endDate: null,
            },
          });

        if (existingAssignment) {
          throw new ConflictException(
            'This unit already has an active occupancy assignment.',
          );
        }

        if (unit.status === 'OCCUPIED') {
          throw new ConflictException(
            'This unit is marked as occupied and cannot receive another assignment.',
          );
        }

        if (
          data.occupancyType !== 'OWNER_OCCUPIER' &&
          data.occupancyType !== 'TENANT'
        ) {
          throw new BadRequestException(
            'Occupancy type must be OWNER_OCCUPIER or TENANT.',
          );
        }

        if (data.occupancyType === 'OWNER_OCCUPIER') {
          const ownership =
            await transaction.unitOwnership.findFirst({
              where: {
                residentId: data.residentId,
                unitId: data.unitId,
                endDate: null,
              },
            });

          if (!ownership) {
            throw new ConflictException(
              'An owner-occupier must be the registered owner of this unit.',
            );
          }

          if (data.monthlyRent !== undefined) {
            throw new BadRequestException(
              'An owner-occupier should not have a monthly rental amount.',
            );
          }
        }

        if (data.occupancyType === 'TENANT') {
          if (
            data.monthlyRent === undefined ||
            !Number.isFinite(data.monthlyRent) ||
            data.monthlyRent <= 0
          ) {
            throw new BadRequestException(
              'A tenant must have a valid monthly rent greater than zero.',
            );
          }
        }

        const assignment =
          await transaction.unitAssignment.create({
            data: {
              residentId: data.residentId,
              unitId: data.unitId,
              occupancyType: data.occupancyType as any,
              monthlyRent: data.monthlyRent,
              startDate,
            },
            include: {
              resident: true,
              unit: {
                include: {
                  building: true,
                },
              },
            },
          });

        await transaction.unit.update({
          where: { id: data.unitId },
          data: {
            status: 'OCCUPIED',
          },
        });

        return assignment;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }

  // End an occupancy assignment when a resident moves out
  async endAssignment(id: number) {
    return this.prisma.$transaction(
      async (transaction) => {
        const assignment =
          await transaction.unitAssignment.findUnique({
            where: { id },
          });

        if (!assignment) {
          throw new NotFoundException(
            `Occupancy assignment with ID ${id} was not found.`,
          );
        }

        if (assignment.endDate) {
          throw new ConflictException(
            'This occupancy assignment has already ended.',
          );
        }

        const endDate = new Date();

        if (endDate < assignment.startDate) {
          throw new BadRequestException(
            'The move-out date cannot be earlier than the move-in date.',
          );
        }

        const updatedAssignment =
          await transaction.unitAssignment.update({
            where: { id },
            data: {
              endDate,
            },
            include: {
              resident: true,
              unit: {
                include: {
                  building: true,
                },
              },
            },
          });

        const unit = await transaction.unit.findUnique({
          where: { id: assignment.unitId },
        });

        if (unit && unit.status === 'OCCUPIED') {
          await transaction.unit.update({
            where: { id: assignment.unitId },
            data: {
              status: 'VACANT',
            },
          });
        }

        return updatedAssignment;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }
}