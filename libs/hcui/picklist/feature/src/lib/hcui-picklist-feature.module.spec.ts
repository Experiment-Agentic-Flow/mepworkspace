import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiPicklistFeatureModule } from './hcui-picklist-feature.module';

describe('HcuiPicklistFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPicklistFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPicklistFeatureModule).toBeDefined();
  });
});
