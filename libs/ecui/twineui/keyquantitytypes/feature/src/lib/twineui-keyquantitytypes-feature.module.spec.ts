import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiKeyQuantityTypesFeatureModule } from './twineui-keyquantitytypes-feature.module';

describe('TwineuiCostTypesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiKeyQuantityTypesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiKeyQuantityTypesFeatureModule()).toBeDefined();
  });
});
