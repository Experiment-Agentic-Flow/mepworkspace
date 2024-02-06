import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepProgressDialogModule } from './shared-user-interface-mep-progress-dialog.module';

describe('SharedUserInterfaceMepProgressDialogModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepProgressDialogModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepProgressDialogModule).toBeDefined();
  });
});
