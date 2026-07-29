import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepToolbarModule } from './shared-user-interface-mep-toolbar.module';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';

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
  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[0].scope).toEqual('mepToolbar');
    expect(translocoScopes[0].loader).toBeDefined();
  });
});
