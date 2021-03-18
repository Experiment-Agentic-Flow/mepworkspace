import { async, TestBed } from '@angular/core/testing';
import { HcuiProcurmentListsDataAccessModule } from './hcui-procurment-lists-data-access.module';

describe('HcuiProcurmentListsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProcurmentListsDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiProcurmentListsDataAccessModule).toBeDefined();
  });
});
