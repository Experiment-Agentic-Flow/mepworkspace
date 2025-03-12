import { TestBed } from '@angular/core/testing';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimateDataService } from './estimate-data.service';

describe('EstimateDataService', () => {
  let service: EstimateDataService;
  let featureFlagsApiMock: { getFlagStatus: jest.Mock };
  let mcaaApiMock: { mcaaAuthDetails: jest.Mock };

  beforeEach(() => {
    featureFlagsApiMock = { getFlagStatus: jest.fn() };
    mcaaApiMock = { mcaaAuthDetails: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        EstimateDataService,
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: HcuiMcaaApi, useValue: mcaaApiMock },
      ],
    });

    service = TestBed.inject(EstimateDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isValidMcaaToken', () => {
    it('should return true if laborUnits is not MCAALabor', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.NECADifficult } as Estimate;

      expect(service.isValidMcaaToken(estimate)).toBe(true);
    });

    it('should return true if laborUnits is MCAALabor, TruEst_UKLicense flag is false, and mcaaTokenExpired is false', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      featureFlagsApiMock.getFlagStatus.mockReturnValue(() => false);
      mcaaApiMock.mcaaAuthDetails.mockReturnValue({ mcaaTokenExpired: false });

      expect(service.isValidMcaaToken(estimate)).toBe(true);
    });

    it('should return false if laborUnits is MCAALabor and mcaaAuthDetails returns undefined', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      featureFlagsApiMock.getFlagStatus.mockReturnValue(() => false);
      mcaaApiMock.mcaaAuthDetails.mockReturnValue({ mcaaTokenExpired: undefined });

      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });

    it('should return false if laborUnits is MCAALabor and TruEst_UKLicense flag is true', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      featureFlagsApiMock.getFlagStatus.mockReturnValue(() => true);

      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });

    it('should return false if laborUnits is MCAALabor, TruEst_UKLicense flag is false, and mcaaTokenExpired is true', () => {
      const estimate: Estimate = { laborUnits: LaborUnits.MCAALabor } as Estimate;
      featureFlagsApiMock.getFlagStatus.mockReturnValue(() => false);
      mcaaApiMock.mcaaAuthDetails.mockReturnValue({ mcaaTokenExpired: true });

      expect(service.isValidMcaaToken(estimate)).toBe(false);
    });
  });
});
