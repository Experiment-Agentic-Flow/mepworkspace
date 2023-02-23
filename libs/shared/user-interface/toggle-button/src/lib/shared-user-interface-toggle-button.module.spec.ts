import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceToggleButtonModule } from './shared-user-interface-toggle-button.module';

describe('SharedUserInterfaceToggleButtonModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceToggleButtonModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceToggleButtonModule).toBeDefined();
  });
});
