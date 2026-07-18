import { TestBed } from '@angular/core/testing';
import { SharedUnitsFeatureModule } from './shared-units-feature.module';

describe('SharedUnitsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUnitsFeatureModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedUnitsFeatureModule()).toBeDefined();
    });
  });
});
