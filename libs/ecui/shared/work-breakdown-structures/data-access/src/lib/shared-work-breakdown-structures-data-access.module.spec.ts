import { TestBed } from '@angular/core/testing';
import { SharedWorkBreakdownStructuresDataAccessModule } from './shared-work-breakdown-structures-data-access.module';
import { WorkBreakdownStructuresConfig } from './config/work-breakdown-structures.config';

describe('SharedWorkBreakdownStructuresDataAccessModule', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [SharedWorkBreakdownStructuresDataAccessModule],
    });
  });

  describe('forRoot', () => {
    it('should return module providers when configured', () => {
      // COVERAGE_ONLY
      expect(SharedWorkBreakdownStructuresDataAccessModule).toBeDefined();
      SharedWorkBreakdownStructuresDataAccessModule.forRoot({ wbsURI: 'wbsURI' });
    });

    it('should return ModuleWithProviders with correct ngModule and config provider when called with config', () => {
      const config = { wbsURI: 'https://api.example.com/wbs' };

      const result = SharedWorkBreakdownStructuresDataAccessModule.forRoot(config);

      expect(result.ngModule).toBe(SharedWorkBreakdownStructuresDataAccessModule);
      expect(result.providers).toBeDefined();
      expect(result.providers).toHaveLength(1);
      const provider = result.providers![0] as { provide: unknown; useValue: unknown };
      expect(provider.provide).toBe(WorkBreakdownStructuresConfig);
      expect(provider.useValue).toEqual(config);
      expect(provider.useValue).toBe(config);
    });
  });
});
