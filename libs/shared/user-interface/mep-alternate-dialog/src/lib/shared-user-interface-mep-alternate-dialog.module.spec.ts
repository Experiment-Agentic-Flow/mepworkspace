import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepAlternateDialogModule } from './shared-user-interface-mep-alternate-dialog.module';

describe('SharedUserInterfaceMepAlternateDialogModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepAlternateDialogModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepAlternateDialogModule).toBeDefined();
  });
});
