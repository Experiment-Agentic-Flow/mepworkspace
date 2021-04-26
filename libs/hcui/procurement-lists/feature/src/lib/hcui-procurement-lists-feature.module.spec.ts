import { async, TestBed } from '@angular/core/testing';
import { HcuiProcurementListsFeatureModule } from './hcui-procurement-lists-feature.module';

describe('HcuiProcurementListsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProcurementListsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(HcuiProcurementListsFeatureModule).toBeDefined();
  });
});
