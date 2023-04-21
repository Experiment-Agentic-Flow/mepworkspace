import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { AngularSvgIconModule } from 'angular-svg-icon';

describe('SharedUserInterfaceMepToolbarModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedUserInterfaceMepInfographicModule, AngularSvgIconModule.forRoot()],
      }).compileComponents();
    })
  );

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepInfographicModule).toBeDefined();
  });
});
