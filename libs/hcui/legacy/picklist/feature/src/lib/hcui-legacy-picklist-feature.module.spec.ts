import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiLegacyPicklistFeatureModule } from './hcui-legacy-picklist-feature.module';

describe('HcuiLegacyPicklistFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyPicklistFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyPicklistFeatureModule).toBeDefined();
  });
});
