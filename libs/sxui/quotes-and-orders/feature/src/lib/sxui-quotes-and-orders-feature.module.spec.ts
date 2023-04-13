import { async, TestBed } from '@angular/core/testing';
import { SxuiQuotesAndOrdersFeatureModule } from './sxui-quotes-and-orders-feature.module';

describe('SxuiQuotesAndOrdersFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiQuotesAndOrdersFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiQuotesAndOrdersFeatureModule).toBeDefined();
  });
});
