import { TestBed } from '@angular/core/testing';
import { SharedLabEqDbFeatureModule } from './shared-labor-equip-database-feature.module';

describe('SharedLabEqDbFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedLabEqDbFeatureModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedLabEqDbFeatureModule()).toBeDefined();
    });
  });
});
