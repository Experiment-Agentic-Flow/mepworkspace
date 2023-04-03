import { async, TestBed } from '@angular/core/testing';
import { SxuiQuotesAndOrdersModelModule } from './sxui-quotes-and-orders-model.module';

describe('SxuiQuotesAndOrdersModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiQuotesAndOrdersModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiQuotesAndOrdersModelModule).toBeDefined();
  });
});
