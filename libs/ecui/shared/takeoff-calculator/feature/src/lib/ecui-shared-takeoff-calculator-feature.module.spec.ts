import { async, TestBed } from '@angular/core/testing';
import { EcuiSharedTakeoffCalculatorFeatureModule } from './ecui-shared-takeoff-calculator-feature.module';

describe('EcuiSharedTakeoffCalculatorFeatureModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [EcuiSharedTakeoffCalculatorFeatureModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(EcuiSharedTakeoffCalculatorFeatureModule).toBeDefined();
  });
});