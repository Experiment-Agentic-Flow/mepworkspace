import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiFormulaEngineFeatureModule } from './twineui-formula-engine-feature.module';

describe('TwineuiFormulaEngineFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiFormulaEngineFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiFormulaEngineFeatureModule()).toBeDefined();
  });
});
