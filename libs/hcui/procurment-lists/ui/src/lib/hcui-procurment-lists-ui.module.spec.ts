import { async, TestBed } from '@angular/core/testing';
import { HcuiProcurmentListsUiModule } from './hcui-procurment-lists-ui.module';

describe('HcuiProcurmentListsUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProcurmentListsUiModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiProcurmentListsUiModule).toBeDefined();
  });
});
