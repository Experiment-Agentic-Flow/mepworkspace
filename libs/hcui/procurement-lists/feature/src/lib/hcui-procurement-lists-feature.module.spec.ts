import { async, TestBed } from '@angular/core/testing';
import { HcuiProcurementListsFeatureModule } from './hcui-procurement-lists-feature.module';

describe('HcuiProcurementListsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProcurementListsFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiProcurementListsFeatureModule).toBeDefined();
  });
});
