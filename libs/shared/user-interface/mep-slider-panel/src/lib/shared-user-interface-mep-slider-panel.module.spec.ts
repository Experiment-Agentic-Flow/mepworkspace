import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserInterfaceMepSliderPanelModule } from './shared-user-interface-mep-slider-panel.module';

describe('SharedUserInterfaceMepToolbarModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepSliderPanelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepSliderPanelModule).toBeDefined();
  });
});
