import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from '../generated/prisma/client';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockPrisma = {
    resident: {
      findUnique: jest.fn(),
    },
    unitAssignment: {
      findFirst: jest.fn(),
    },
    facility: {
      findUnique: jest.fn(),
    },
    facilityBooking: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const resident = {
    id: 1,
    userId: 10,
  };

  const facility = {
    id: 1,
    name: 'Communal Hall',
    requiresBooking: true,
  };

  const activeAssignment = {
    id: 1,
    residentId: 1,
    endDate: null,
  };

  const futureBookingDate = '2099-06-15';

  const futureBooking = {
    id: 1,
    residentId: 1,
    facilityId: 1,
    status: BookingStatus.PENDING,
    bookingDate: new Date('2099-06-14T21:00:00.000Z'),
    startTime: new Date('2099-06-15T07:00:00.000Z'),
    endTime: new Date('2099-06-15T08:00:00.000Z'),
    resident: {
      userId: 10,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new BookingsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    const validData = {
      facilityId: 1,
      bookingDate: futureBookingDate,
      startTime: '2099-06-15T10:00:00',
      endTime: '2099-06-15T11:00:00',
      purpose: 'Residents meeting',
      attendees: 10,
    };

    function prepareValidResident() {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unitAssignment.findFirst.mockResolvedValue(
        activeAssignment,
      );
      mockPrisma.facility.findUnique.mockResolvedValue(facility);
      mockPrisma.facilityBooking.findFirst.mockResolvedValue(null);
    }

    it('should reject users who are not registered residents', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.create(10, validData as any),
      ).rejects.toThrow(ForbiddenException);

      expect(mockPrisma.facilityBooking.create).not.toHaveBeenCalled();
    });

    it('should reject residents without active occupancy', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unitAssignment.findFirst.mockResolvedValue(null);

      await expect(
        service.create(10, validData as any),
      ).rejects.toThrow(ForbiddenException);

      expect(mockPrisma.facilityBooking.create).not.toHaveBeenCalled();
    });

    it('should reject a facility that does not exist', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unitAssignment.findFirst.mockResolvedValue(
        activeAssignment,
      );
      mockPrisma.facility.findUnique.mockResolvedValue(null);

      await expect(
        service.create(10, validData as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject bookings for open-access facilities', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unitAssignment.findFirst.mockResolvedValue(
        activeAssignment,
      );
      mockPrisma.facility.findUnique.mockResolvedValue({
        ...facility,
        requiresBooking: false,
      });

      await expect(
        service.create(10, validData as any),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.facilityBooking.create).not.toHaveBeenCalled();
    });

    it('should reject an end time earlier than the start time', async () => {
      prepareValidResident();

      await expect(
        service.create(10, {
          ...validData,
          startTime: '2099-06-15T11:00:00',
          endTime: '2099-06-15T10:00:00',
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject booking times outside the selected booking date', async () => {
      prepareValidResident();

      await expect(
        service.create(10, {
          ...validData,
          startTime: '2099-06-16T10:00:00',
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject overlapping existing bookings', async () => {
      prepareValidResident();

      mockPrisma.facilityBooking.findFirst.mockResolvedValue({
        id: 5,
        status: BookingStatus.PENDING,
      });

      await expect(
        service.create(10, validData as any),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.facilityBooking.create).not.toHaveBeenCalled();
    });

    it('should create a valid booking when no conflict exists', async () => {
      prepareValidResident();

      const createdBooking = {
        id: 20,
        residentId: 1,
        facilityId: 1,
        purpose: 'Residents meeting',
        attendees: 10,
      };

      mockPrisma.facilityBooking.create.mockResolvedValue(
        createdBooking,
      );

      const result = await service.create(
        10,
        validData as any,
      );

      expect(result).toEqual(createdBooking);
      expect(mockPrisma.facilityBooking.create).toHaveBeenCalled();
    });
  });

  describe('review', () => {
    it('should reject a booking that does not exist', async () => {
      mockPrisma.facilityBooking.findUnique.mockResolvedValue(null);

      await expect(
        service.review(99, 2, BookingStatus.APPROVED),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject reviewing a booking that is not pending', async () => {
      mockPrisma.facilityBooking.findUnique.mockResolvedValue({
        ...futureBooking,
        status: BookingStatus.APPROVED,
      });

      await expect(
        service.review(1, 2, BookingStatus.REJECTED),
      ).rejects.toThrow(ConflictException);
    });

    it('should reject approval when another approved booking conflicts', async () => {
      mockPrisma.facilityBooking.findUnique.mockResolvedValue(
        futureBooking,
      );

      mockPrisma.facilityBooking.findFirst.mockResolvedValue({
        id: 2,
        status: BookingStatus.APPROVED,
      });

      await expect(
        service.review(1, 2, BookingStatus.APPROVED),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.facilityBooking.update).not.toHaveBeenCalled();
    });

    it('should reject invalid review statuses', async () => {
      await expect(
        service.review(1, 2, BookingStatus.CANCELLED),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.facilityBooking.update).not.toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it('should reject cancellation of another resident booking', async () => {
      mockPrisma.facilityBooking.findUnique.mockResolvedValue({
        ...futureBooking,
        resident: {
          userId: 20,
        },
      });

      await expect(
        service.cancel(1, 10),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject cancellation of an already cancelled booking', async () => {
      mockPrisma.facilityBooking.findUnique.mockResolvedValue({
        ...futureBooking,
        status: BookingStatus.CANCELLED,
      });

      await expect(
        service.cancel(1, 10),
      ).rejects.toThrow(ConflictException);
    });
  });
});