import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiMcaaFeatureModule } from './hcui-mcaa-feature.module';

describe('HcuiMcaaFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiMcaaFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiMcaaFeatureModule).toBeDefined();
  });
});
