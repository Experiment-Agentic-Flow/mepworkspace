import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepAppliedResultFilterModule } from './shared-user-interface-mep-applied-result-filter.module';

describe('SharedUserInterfaceMepAppliedResultFilterModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepAppliedResultFilterModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepAppliedResultFilterModule).toBeDefined();
  });
});
