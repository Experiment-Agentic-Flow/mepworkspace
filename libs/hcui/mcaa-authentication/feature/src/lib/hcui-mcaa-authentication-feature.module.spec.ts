import { async, TestBed } from '@angular/core/testing';
import { HcuiMcaaAuthenticationFeatureModule } from './hcui-mcaa-authentication-feature.module';

describe('HcuiMcaaAuthenticationFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiMcaaAuthenticationFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiMcaaAuthenticationFeatureModule).toBeDefined();
  });
});
