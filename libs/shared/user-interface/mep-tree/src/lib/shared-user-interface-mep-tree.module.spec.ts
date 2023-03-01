import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepTreeModule } from './shared-user-interface-mep-tree.module';

describe('SharedUserInterfaceMepTreeModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepTreeModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepTreeModule).toBeDefined();
  });
});
