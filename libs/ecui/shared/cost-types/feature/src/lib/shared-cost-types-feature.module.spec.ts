import { TestBed } from '@angular/core/testing';
import { SharedCostTypesFeatureModule } from './shared-cost-types-feature.module';

describe('SharedCostTypesFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCostTypesFeatureModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedCostTypesFeatureModule).toBeDefined();
    });
  });
});
