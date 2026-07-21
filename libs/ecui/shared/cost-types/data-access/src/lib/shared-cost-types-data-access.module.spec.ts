import { TestBed } from '@angular/core/testing';
import { SharedCostTypesDataAccessModule } from './shared-cost-types-data-access.module';

describe('SharedCostTypesDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCostTypesDataAccessModule],
    }).compileComponents();
  });

  describe('module creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedCostTypesDataAccessModule).toBeDefined();
    });
  });
});
