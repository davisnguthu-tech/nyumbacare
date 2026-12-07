import { Test, TestingModule } from '@nestjs/testing';

import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

import { BookingStatus } from '../generated/prisma/client';

describe('BookingsController', () => {
  let controller: BookingsController;
  let service: BookingsService;

  const mockBookingsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    review: jest.fn(),
    cancel: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        {
          provide: BookingsService,
          useValue: mockBookingsService,
        },
      ],
    }).compile();

    controller = module.get<BookingsController>(
      BookingsController,
    );

    service = module.get<BookingsService>(
      BookingsService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a booking for the authenticated resident', async () => {
      const data = {
  facilityId: 1,
  bookingDate: '2026-12-10',
  startTime: '10:00',
  endTime: '12:00',
  purpose: 'Family gathering',
  attendees: 10,
};

      const expectedResult = {
        id: 1,
        status: BookingStatus.PENDING,
      };

      mockBookingsService.create.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.create({ user: { id: 5 } }, data),
      ).resolves.toEqual(expectedResult);

      expect(service.create).toHaveBeenCalledWith(5, data);
    });
  });

  describe('findAll', () => {
    it('should return bookings using the authenticated user ID and role', async () => {
      const expectedResult = [
        { id: 1, status: BookingStatus.PENDING },
      ];

      mockBookingsService.findAll.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.findAll({
          user: { id: 5, role: 'RESIDENT' },
        }),
      ).resolves.toEqual(expectedResult);

      expect(service.findAll).toHaveBeenCalledWith(
        5,
        'RESIDENT',
      );
    });
  });

  describe('findOne', () => {
    it('should return a booking using its ID and authenticated user details', async () => {
      const expectedResult = {
        id: 1,
        status: BookingStatus.PENDING,
      };

      mockBookingsService.findOne.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.findOne(1, {
          user: { id: 5, role: 'RESIDENT' },
        }),
      ).resolves.toEqual(expectedResult);

      expect(service.findOne).toHaveBeenCalledWith(
        1,
        5,
        'RESIDENT',
      );
    });
  });

  describe('review', () => {
    it('should review a booking using the authenticated manager ID', async () => {
      const expectedResult = {
        id: 1,
        status: BookingStatus.APPROVED,
      };

      mockBookingsService.review.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.review(
          1,
          { user: { id: 2 } },
          BookingStatus.APPROVED,
        ),
      ).resolves.toEqual(expectedResult);

      expect(service.review).toHaveBeenCalledWith(
        1,
        2,
        BookingStatus.APPROVED,
      );
    });
  });

  describe('cancel', () => {
    it('should cancel a booking using the authenticated resident ID', async () => {
      const expectedResult = {
        id: 1,
        status: BookingStatus.CANCELLED,
      };

      mockBookingsService.cancel.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.cancel(1, { user: { id: 5 } }),
      ).resolves.toEqual(expectedResult);

      expect(service.cancel).toHaveBeenCalledWith(1, 5);
    });
  });
});