
import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  const mockDashboardService = {
    getOverview: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        {
          provide: DashboardService,
          useValue: mockDashboardService,
        },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getOverview', () => {
    it('should return the dashboard overview from DashboardService', async () => {
      const overview = {
        estates: 1,
        buildings: 3,
        units: 12,
        occupiedUnits: 7,
        vacantUnits: 5,
        residents: 9,
      };

      mockDashboardService.getOverview.mockResolvedValue(overview);

      await expect(controller.getOverview()).resolves.toEqual(overview);

      expect(mockDashboardService.getOverview).toHaveBeenCalledTimes(1);
    });
  });
});
