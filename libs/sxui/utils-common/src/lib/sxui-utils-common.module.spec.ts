import { async, TestBed } from '@angular/core/testing';
import { SxuiUtilsCommonModule } from './sxui-utils-common.module';

describe('SxuiUtilsCommonModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiUtilsCommonModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiUtilsCommonModule).toBeDefined();
  });
});
