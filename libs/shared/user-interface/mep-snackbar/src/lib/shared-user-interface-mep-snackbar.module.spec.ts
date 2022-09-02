import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserInterfaceMepSnackbarModule } from './shared-user-interface-mep-snackbar.module';

describe('SharedUserInterfaceMepSnackbarModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepSnackbarModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepSnackbarModule).toBeDefined();
  });
});
