import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiCloseoutFeatureModule } from './hcui-closeout-feature.module';

describe('HcuiCloseoutFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiCloseoutFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiCloseoutFeatureModule).toBeDefined();
  });
});
