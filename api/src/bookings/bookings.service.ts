import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../generated/prisma/client';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Convert a date-only value into Nairobi midnight
  private parseNairobiDate(dateString: string): Date {
    const date = new Date(`${dateString}T00:00:00+03:00`);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Please provide a valid booking date.');
    }

    return date;
  }

  // Convert a date-time value into a valid Date
  private parseDateTime(dateString: string): Date {
    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(dateString);

    const value = hasTimezone
      ? dateString
      : `${dateString}+03:00`;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Please provide valid booking times.');
    }

    return date;
  }

  // Get a date in Nairobi's local calendar
  private getNairobiDate(date: Date): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Nairobi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }

  // Create a resident booking request
  async create(userId: number, data: CreateBookingDto) {
    const resident = await this.prisma.resident.findUnique({
      where: { userId },
    });

    if (!resident) {
      throw new ForbiddenException(
        'Only registered residents can make bookings.',
      );
    }

    const activeAssignment = await this.prisma.unitAssignment.findFirst({
      where: {
        residentId: resident.id,
        endDate: null,
      },
    });

    if (!activeAssignment) {
      throw new ForbiddenException(
        'You must have an active occupancy assignment to make a booking.',
      );
    }

    const facility = await this.prisma.facility.findUnique({
      where: { id: data.facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found.');
    }

    if (!facility.requiresBooking) {
      throw new BadRequestException(
        'This facility does not require bookings.',
      );
    }

    const bookingDate = this.parseNairobiDate(data.bookingDate);
    const startTime = this.parseDateTime(data.startTime);
    const endTime = this.parseDateTime(data.endTime);

    if (this.getNairobiDate(startTime) !== data.bookingDate) {
      throw new BadRequestException(
        'The booking start time must fall on the selected booking date.',
      );
    }

    if (this.getNairobiDate(endTime) !== data.bookingDate) {
      throw new BadRequestException(
        'The booking end time must fall on the selected booking date.',
      );
    }

    if (endTime <= startTime) {
      throw new BadRequestException(
        'The booking end time must be later than the start time.',
      );
    }

    if (startTime <= new Date()) {
      throw new BadRequestException(
        'The booking start time must be in the future.',
      );
    }

    const nextDay = new Date(
      bookingDate.getTime() + 24 * 60 * 60 * 1000,
    );

    const conflictingBooking = await this.prisma.facilityBooking.findFirst({
      where: {
        facilityId: data.facilityId,
        bookingDate: {
          gte: bookingDate,
          lt: nextDay,
        },
        status: {
          in: [
            BookingStatus.PENDING,
            BookingStatus.APPROVED,
          ],
        },
        startTime: {
          lt: endTime,
        },
        endTime: {
          gt: startTime,
        },
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'This facility already has a booking during the requested time.',
      );
    }

    return this.prisma.facilityBooking.create({
      data: {
        residentId: resident.id,
        facilityId: data.facilityId,
        bookingDate,
        startTime,
        endTime,
        purpose: data.purpose,
        attendees: data.attendees,
      },
      include: {
        resident: true,
        facility: true,
      },
    });
  }

  // List bookings
  async findAll(userId: number, role: string) {
    if (role === 'ESTATE_MANAGER' || role === 'ADMIN') {
      return this.prisma.facilityBooking.findMany({
        include: {
          resident: true,
          facility: true,
          reviewedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          bookingDate: 'desc',
        },
      });
    }

    const resident = await this.prisma.resident.findUnique({
      where: { userId },
    });

    if (!resident) {
      throw new ForbiddenException('Resident record not found.');
    }

    return this.prisma.facilityBooking.findMany({
      where: {
        residentId: resident.id,
      },
      include: {
        facility: true,
        reviewedBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        bookingDate: 'desc',
      },
    });
  }

  // View one booking
  async findOne(id: number, userId: number, role: string) {
    const booking = await this.prisma.facilityBooking.findUnique({
      where: { id },
      include: {
        resident: true,
        facility: true,
        reviewedBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found.');
    }

    if (
      role !== 'ESTATE_MANAGER' &&
      role !== 'ADMIN' &&
      booking.resident.userId !== userId
    ) {
      throw new ForbiddenException(
        'You can only view your own bookings.',
      );
    }

    return booking;
  }

  // Approve or reject a booking
  async review(
    id: number,
    reviewerId: number,
    status: BookingStatus,
  ) {
    if (
      status !== BookingStatus.APPROVED &&
      status !== BookingStatus.REJECTED
    ) {
      throw new BadRequestException(
        'A booking can only be approved or rejected.',
      );
    }

    const booking = await this.prisma.facilityBooking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found.');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'Only pending bookings can be reviewed.',
      );
    }

    if (status === BookingStatus.APPROVED) {
      const conflictingBooking =
        await this.prisma.facilityBooking.findFirst({
          where: {
            id: { not: id },
            facilityId: booking.facilityId,
            bookingDate: booking.bookingDate,
            status: BookingStatus.APPROVED,
            startTime: { lt: booking.endTime },
            endTime: { gt: booking.startTime },
          },
        });

      if (conflictingBooking) {
        throw new ConflictException(
          'Another approved booking conflicts with this request.',
        );
      }
    }

    return this.prisma.facilityBooking.update({
      where: { id },
      data: {
        status,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
      },
      include: {
        resident: true,
        facility: true,
      },
    });
  }

  // Cancel a resident's own booking
  async cancel(id: number, userId: number) {
    const booking = await this.prisma.facilityBooking.findUnique({
      where: { id },
      include: {
        resident: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found.');
    }

    if (booking.resident.userId !== userId) {
      throw new ForbiddenException(
        'You can only cancel your own bookings.',
      );
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.APPROVED
    ) {
      throw new ConflictException(
        'This booking can no longer be cancelled.',
      );
    }

    return this.prisma.facilityBooking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
      include: {
        facility: true,
      },
    });
  }
}