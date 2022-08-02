import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiCostTypesFeatureModule } from './twineui-cost-types-feature.module';

describe('TwineuiCostTypesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiCostTypesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiCostTypesFeatureModule()).toBeDefined();
  });
});
