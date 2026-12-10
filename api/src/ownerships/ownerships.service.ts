
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OwnershipsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  private parseDate(dateString?: string): Date {
    if (!dateString) {
      return new Date();
    }

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateString);

    const date = isDateOnly
      ? new Date(`${dateString}T00:00:00+03:00`)
      : new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(
        'Please provide a valid ownership date.',
      );
    }

    return date;
  }

  // Retrieve all ownership records
  async findAll() {
    return this.prisma.unitOwnership.findMany({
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

  // Retrieve ownership history for one unit
  async findByUnit(unitId: number) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${unitId} was not found.`,
      );
    }

    return this.prisma.unitOwnership.findMany({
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

  // Register ownership for a unit without an active owner
  async create(data: {
    residentId: number;
    unitId: number;
    startDate?: string;
  }) {
    const startDate = this.parseDate(data.startDate);

    const resident = await this.prisma.resident.findUnique({
      where: { id: data.residentId },
    });

    if (!resident) {
      throw new NotFoundException(
        `Resident with ID ${data.residentId} was not found.`,
      );
    }

    const unit = await this.prisma.unit.findUnique({
      where: { id: data.unitId },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${data.unitId} was not found.`,
      );
    }

    const existingOwnership =
      await this.prisma.unitOwnership.findFirst({
        where: {
          unitId: data.unitId,
          endDate: null,
        },
      });

    if (existingOwnership) {
      throw new ConflictException(
        'This unit already has an active ownership record. Use the transfer operation to change its owner.',
      );
    }

    return this.prisma.unitOwnership.create({
      data: {
        residentId: data.residentId,
        unitId: data.unitId,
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
  }

  // Transfer ownership while preserving the previous owner's history
  async transferOwnership(
    ownershipId: number,
    data: {
      residentId: number;
      startDate?: string;
    },
  ) {
    const transferDate = this.parseDate(data.startDate);

    return this.prisma.$transaction(
      async (transaction) => {
        const currentOwnership =
          await transaction.unitOwnership.findUnique({
            where: { id: ownershipId },
          });

        if (!currentOwnership) {
          throw new NotFoundException(
            `Ownership record with ID ${ownershipId} was not found.`,
          );
        }

        if (currentOwnership.endDate) {
          throw new ConflictException(
            'This ownership record has already ended.',
          );
        }

        if (data.residentId === currentOwnership.residentId) {
          throw new BadRequestException(
            'The new owner must be different from the current owner.',
          );
        }

        const newOwner = await transaction.resident.findUnique({
          where: { id: data.residentId },
        });

        if (!newOwner) {
          throw new NotFoundException(
            `Resident with ID ${data.residentId} was not found.`,
          );
        }

        if (transferDate < currentOwnership.startDate) {
          throw new BadRequestException(
            'The transfer date cannot be earlier than the current ownership start date.',
          );
        }

        const existingActiveOwnership =
          await transaction.unitOwnership.findFirst({
            where: {
              unitId: currentOwnership.unitId,
              endDate: null,
            },
          });

        if (
          !existingActiveOwnership ||
          existingActiveOwnership.id !== currentOwnership.id
        ) {
          throw new ConflictException(
            'The unit no longer has this ownership record as its active owner.',
          );
        }

        const unit = await transaction.unit.findUnique({
          where: { id: currentOwnership.unitId },
        });

        if (!unit) {
          throw new NotFoundException(
            'The residential unit associated with this ownership was not found.',
          );
        }

        await transaction.unitOwnership.update({
          where: { id: ownershipId },
          data: {
            endDate: transferDate,
          },
        });

        const ownerOccupancy =
          await transaction.unitAssignment.findFirst({
            where: {
              unitId: currentOwnership.unitId,
              residentId: currentOwnership.residentId,
              occupancyType: 'OWNER_OCCUPIER',
              endDate: null,
            },
          });

        if (ownerOccupancy) {
          if (transferDate < ownerOccupancy.startDate) {
            throw new BadRequestException(
              'The transfer date cannot be earlier than the outgoing owner occupancy start date.',
            );
          }

          await transaction.unitAssignment.update({
            where: { id: ownerOccupancy.id },
            data: {
              endDate: transferDate,
            },
          });
        }

        const newOwnership =
          await transaction.unitOwnership.create({
            data: {
              residentId: data.residentId,
              unitId: currentOwnership.unitId,
              startDate: transferDate,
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

        // Preserve OCCUPIED when a tenant remains in the unit.
        // Otherwise, an outgoing owner-occupier leaves the unit vacant.
        if (ownerOccupancy) {
          const activeAssignment =
            await transaction.unitAssignment.findFirst({
              where: {
                unitId: currentOwnership.unitId,
                endDate: null,
              },
            });

          if (!activeAssignment && unit.status === 'OCCUPIED') {
            await transaction.unit.update({
              where: { id: currentOwnership.unitId },
              data: { status: 'VACANT' },
            });
          }
        }

        return newOwnership;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }

  // End an existing ownership record
  async endOwnership(id: number) {
    const ownership = await this.prisma.unitOwnership.findUnique({
      where: { id },
    });

    if (!ownership) {
      throw new NotFoundException(
        `Ownership record with ID ${id} was not found.`,
      );
    }

    if (ownership.endDate) {
      throw new ConflictException(
        'This ownership record has already ended.',
      );
    }

    return this.prisma.unitOwnership.update({
      where: { id },
      data: {
        endDate: new Date(),
      },
    });
  }
}
