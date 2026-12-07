import { Test, TestingModule } from '@nestjs/testing';

import { AnnouncementsController } from './announcements.controller';
import { AnnouncementsService } from './announcements.service';

describe('AnnouncementsController', () => {
  let controller: AnnouncementsController;
  let service: AnnouncementsService;

  const mockAnnouncementsService = {
    findPublished: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnnouncementsController],
      providers: [
        {
          provide: AnnouncementsService,
          useValue: mockAnnouncementsService,
        },
      ],
    }).compile();

    controller = module.get<AnnouncementsController>(
      AnnouncementsController,
    );

    service = module.get<AnnouncementsService>(
      AnnouncementsService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return published announcements', async () => {
      const expectedResult = [
        { id: 1, title: 'Water Supply Notice', published: true },
      ];

      mockAnnouncementsService.findPublished.mockResolvedValue(
        expectedResult,
      );

      await expect(controller.findAll()).resolves.toEqual(
        expectedResult,
      );

      expect(service.findPublished).toHaveBeenCalled();
    });
  });

  describe('findAllForManagement', () => {
    it('should return all announcements including drafts', async () => {
      const expectedResult = [
        { id: 1, title: 'Water Supply Notice', published: true },
        { id: 2, title: 'Upcoming Maintenance', published: false },
      ];

      mockAnnouncementsService.findAll.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.findAllForManagement(),
      ).resolves.toEqual(expectedResult);

      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an announcement with unpublished access disabled', async () => {
      const expectedResult = {
        id: 1,
        title: 'Water Supply Notice',
        published: true,
      };

      mockAnnouncementsService.findOne.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.findOne(1),
      ).resolves.toEqual(expectedResult);

      expect(service.findOne).toHaveBeenCalledWith(1, false);
    });
  });

  describe('create', () => {
    it('should create an announcement using the authenticated manager ID', async () => {
      const data = {
  estateId: 1,
  title: 'Community Meeting',
  content: 'A community meeting will be held in the communal hall.',
  published: true,
};

      const expectedResult = {
        id: 3,
        ...data,
      };

      mockAnnouncementsService.create.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.create({ user: { id: 2 } }, data),
      ).resolves.toEqual(expectedResult);

      expect(service.create).toHaveBeenCalledWith(2, data);
    });
  });

  describe('update', () => {
    it('should update an announcement by ID', async () => {
      const data = {
        title: 'Updated Community Meeting',
        published: false,
      };

      const expectedResult = {
        id: 3,
        ...data,
      };

      mockAnnouncementsService.update.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.update(3, data),
      ).resolves.toEqual(expectedResult);

      expect(service.update).toHaveBeenCalledWith(3, data);
    });
  });

  describe('remove', () => {
    it('should delete an announcement by ID', async () => {
      const expectedResult = {
        id: 3,
        title: 'Community Meeting',
      };

      mockAnnouncementsService.remove.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.remove(3),
      ).resolves.toEqual(expectedResult);

      expect(service.remove).toHaveBeenCalledWith(3);
    });
  });
});