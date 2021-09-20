import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepToolbarModule } from './shared-user-interface-mep-toolbar.module';

describe('SharedUserInterfaceMepToolbarModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepToolbarModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepToolbarModule).toBeDefined();
  });
});
