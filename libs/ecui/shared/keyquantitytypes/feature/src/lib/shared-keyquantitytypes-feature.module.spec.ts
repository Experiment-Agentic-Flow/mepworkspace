import { TestBed } from '@angular/core/testing';
import { SharedKeyQuantityTypesFeatureModule } from './shared-keyquantitytypes-feature.module';

describe('SharedKeyQuantityTypesFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedKeyQuantityTypesFeatureModule],
    }).compileComponents();
  });

  describe('module creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedKeyQuantityTypesFeatureModule).toBeDefined();
    });
  });
});
