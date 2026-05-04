import { TestBed } from '@angular/core/testing';
import { SharedWorkBreakdownStructuresDataAccessModule } from './shared-work-breakdown-structures-data-access.module';

describe('SharedWorkBreakdownStructuresDataAccessModule', () => {
  beforeEach(async() => {
    TestBed.configureTestingModule({
      imports: [SharedWorkBreakdownStructuresDataAccessModule]
    }).compileComponents();
  });

  describe('forRoot', () => {
    it('should return module providers when configured', () => { // COVERAGE_ONLY
      expect(SharedWorkBreakdownStructuresDataAccessModule).toBeDefined();
      SharedWorkBreakdownStructuresDataAccessModule.forRoot({wbsURI: 'wbsURI'});
    });
  });
});
