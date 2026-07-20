import { TestBed } from '@angular/core/testing';
import { SharedCostTypesDataAccessModule } from './shared-keyquantitytypes-data-access.module';

describe('SharedCostTypesDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCostTypesDataAccessModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedCostTypesDataAccessModule).toBeDefined();
    });
  });
});
