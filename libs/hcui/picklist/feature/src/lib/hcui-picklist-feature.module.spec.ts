import { async, TestBed } from '@angular/core/testing';
import { HcuiPicklistFeatureModule } from './hcui-picklist-feature.module';

describe('HcuiPicklistFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPicklistFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPicklistFeatureModule).toBeDefined();
  });
});
