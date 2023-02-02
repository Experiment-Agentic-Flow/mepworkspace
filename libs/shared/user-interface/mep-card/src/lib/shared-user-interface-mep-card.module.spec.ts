import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepCardModule } from './shared-user-interface-mep-card.module';

describe('SharedUserInterfaceMepCardModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepCardModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepCardModule).toBeDefined();
  });
});
