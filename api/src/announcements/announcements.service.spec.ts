import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { AnnouncementsService } from './announcements.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AnnouncementsService', () => {
  let service: AnnouncementsService;

  const mockPrisma = {
    estate: {
      findUnique: jest.fn(),
    },
    announcement: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const estate = {
    id: 1,
    name: 'Mwangaza Court',
  };

  const announcement = {
    id: 10,
    title: 'Water Supply Maintenance',
    content: 'Water supply will be interrupted during scheduled maintenance.',
    published: true,
    estateId: 1,
    createdById: 5,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new AnnouncementsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    const createData = {
      title: 'Water Supply Maintenance',
      content: 'Water supply will be interrupted during scheduled maintenance.',
      estateId: 1,
      published: true,
    };

    it('should reject an estate that does not exist', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(null);

      await expect(
        service.create(5, createData as any),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.announcement.create).not.toHaveBeenCalled();
    });

    it('should create an announcement linked to the estate and creator', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);
      mockPrisma.announcement.create.mockResolvedValue(announcement);

      const result = await service.create(5, createData as any);

      expect(result).toEqual(announcement);

      expect(mockPrisma.estate.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(mockPrisma.announcement.create).toHaveBeenCalledWith({
        data: {
          title: 'Water Supply Maintenance',
          content:
            'Water supply will be interrupted during scheduled maintenance.',
          published: true,
          estateId: 1,
          createdById: 5,
        },
        include: {
          estate: true,
        },
      });
    });

    it('should create an unpublished announcement by default', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);
      mockPrisma.announcement.create.mockResolvedValue({
        ...announcement,
        published: false,
      });

      await service.create(5, {
        title: 'Upcoming Estate Meeting',
        content: 'An estate meeting will be held next week.',
        estateId: 1,
      } as any);

      expect(mockPrisma.announcement.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            published: false,
          }),
        }),
      );
    });
  });

  describe('findPublished', () => {
    it('should retrieve published announcements only', async () => {
      mockPrisma.announcement.findMany.mockResolvedValue([announcement]);

      const result = await service.findPublished();

      expect(result).toEqual([announcement]);

      expect(mockPrisma.announcement.findMany).toHaveBeenCalledWith({
        where: {
          published: true,
        },
        include: {
          estate: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findAll', () => {
    it('should retrieve all announcements for management', async () => {
      mockPrisma.announcement.findMany.mockResolvedValue([announcement]);

      const result = await service.findAll();

      expect(result).toEqual([announcement]);

      expect(mockPrisma.announcement.findMany).toHaveBeenCalledWith({
        include: {
          estate: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve a published announcement for a resident', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      const result = await service.findOne(10, false);

      expect(result).toEqual(announcement);
    });

    it('should allow a manager to retrieve an unpublished announcement', async () => {
      const unpublishedAnnouncement = {
        ...announcement,
        published: false,
      };

      mockPrisma.announcement.findUnique.mockResolvedValue(
        unpublishedAnnouncement,
      );

      const result = await service.findOne(10, true);

      expect(result).toEqual(unpublishedAnnouncement);
    });

    it('should hide an unpublished announcement from a resident', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue({
        ...announcement,
        published: false,
      });

      await expect(
        service.findOne(10, false),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject an announcement that does not exist', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99, true),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should reject an announcement that does not exist', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { title: 'Updated announcement' }),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.announcement.update).not.toHaveBeenCalled();
    });

    it('should reject a title containing fewer than five characters', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      await expect(
        service.update(10, { title: 'Test' }),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.announcement.update).not.toHaveBeenCalled();
    });

    it('should reject content containing fewer than ten characters', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      await expect(
        service.update(10, { content: 'Too short' }),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.announcement.update).not.toHaveBeenCalled();
    });

    it('should reject a title containing only whitespace', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      await expect(
        service.update(10, { title: '     ' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject content containing only whitespace', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      await expect(
        service.update(10, { content: '          ' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should update an announcement successfully', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      const updateData = {
        title: 'Updated Water Supply Notice',
        content: 'The scheduled water maintenance has been completed.',
        published: false,
      };

      const updatedAnnouncement = {
        ...announcement,
        ...updateData,
      };

      mockPrisma.announcement.update.mockResolvedValue(
        updatedAnnouncement,
      );

      const result = await service.update(10, updateData);

      expect(result).toEqual(updatedAnnouncement);

      expect(mockPrisma.announcement.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: updateData,
        include: {
          estate: true,
        },
      });
    });

    it('should allow publishing an announcement without changing its content', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);

      mockPrisma.announcement.update.mockResolvedValue({
        ...announcement,
        published: false,
      });

      await service.update(10, { published: false });

      expect(mockPrisma.announcement.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { published: false },
        include: {
          estate: true,
        },
      });
    });
  });

  describe('remove', () => {
    it('should reject an announcement that does not exist', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(null);

      await expect(
        service.remove(99),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.announcement.delete).not.toHaveBeenCalled();
    });

    it('should delete an existing announcement', async () => {
      mockPrisma.announcement.findUnique.mockResolvedValue(announcement);
      mockPrisma.announcement.delete.mockResolvedValue(announcement);

      const result = await service.remove(10);

      expect(result).toEqual(announcement);

      expect(mockPrisma.announcement.delete).toHaveBeenCalledWith({
        where: { id: 10 },
      });
    });
  });
});