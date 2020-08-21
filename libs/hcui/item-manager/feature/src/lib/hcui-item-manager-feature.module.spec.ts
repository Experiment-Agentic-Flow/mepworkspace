import { async, TestBed } from '@angular/core/testing';
import { HcuiItemManagerFeatureModule } from './hcui-item-manager-feature.module';

describe('HcuiItemManagerFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiItemManagerFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiItemManagerFeatureModule).toBeDefined();
  });
});
