import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatesDataAccessModule } from './shared-estimates-data-access.module';

describe('SharedEstimatesDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatesDataAccessModule],
    }).compileComponents();
  });

  describe('forRoot', () => {
    it('should return module metadata when called', () => {
      // COVERAGE_ONLY
      expect(SharedEstimatesDataAccessModule).toBeDefined();
      expect(SharedEstimatesDataAccessModule.forRoot(undefined)).toBeDefined();
    });
  });
});
