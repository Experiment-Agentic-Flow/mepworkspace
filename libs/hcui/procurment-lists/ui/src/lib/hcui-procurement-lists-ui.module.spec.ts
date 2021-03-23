import { async, TestBed } from '@angular/core/testing';
import { HcuiProcurementListsUiModule } from './hcui-procurement-lists-ui.module';

describe('HcuiProcurementListsUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProcurementListsUiModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiProcurementListsUiModule).toBeDefined();
  });
});
