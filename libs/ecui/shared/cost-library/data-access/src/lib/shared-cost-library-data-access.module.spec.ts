import { TestBed } from '@angular/core/testing';
import { SharedCostLibraryDataAccessModule } from './shared-cost-library-data-access.module';

describe('SharedCostLibraryDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCostLibraryDataAccessModule],
    }).compileComponents();
  });

  describe('forRoot', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedCostLibraryDataAccessModule).toBeDefined();
      expect(
        SharedCostLibraryDataAccessModule.forRoot({ costLibraryURI: 'http://localhost:49792/costlibraries' })
      ).toBeDefined();
    });
  });
});
