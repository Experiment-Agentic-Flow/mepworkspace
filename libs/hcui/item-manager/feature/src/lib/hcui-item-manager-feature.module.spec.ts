import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiItemManagerFeatureModule } from './hcui-item-manager-feature.module';

describe('HcuiItemManagerFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiItemManagerFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiItemManagerFeatureModule).toBeDefined();
  });
});
