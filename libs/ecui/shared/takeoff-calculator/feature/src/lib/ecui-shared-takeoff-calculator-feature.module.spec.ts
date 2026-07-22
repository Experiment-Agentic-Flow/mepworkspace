import { TestBed } from '@angular/core/testing';
import { EcuiSharedTakeoffCalculatorFeatureModule } from './ecui-shared-takeoff-calculator-feature.module';

describe('EcuiSharedTakeoffCalculatorFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcuiSharedTakeoffCalculatorFeatureModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(EcuiSharedTakeoffCalculatorFeatureModule).toBeDefined();
    });
  });
});
