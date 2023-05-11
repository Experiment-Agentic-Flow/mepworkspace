import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedFormulaEngineFeatureModule } from './shared-formula-engine-feature.module';

describe('SharedFormulaEngineFeatureModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedFormulaEngineFeatureModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(new SharedFormulaEngineFeatureModule()).toBeDefined();
  });
});
