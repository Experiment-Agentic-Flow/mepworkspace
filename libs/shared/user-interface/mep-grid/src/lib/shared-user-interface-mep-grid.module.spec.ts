import { waitForAsync, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { SharedUserInterfaceMepGridModule } from './shared-user-interface-mep-grid.module';

describe('SharedUserInterfaceMepGridModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepGridModule],
    }).compileComponents();
  }));

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);

    const mepGridScope = translocoScopes.find((scope) => scope.scope === 'mepGrid');

    expect(mepGridScope).toBeTruthy();
    expect(mepGridScope.scope).toEqual('mepGrid');
    expect(mepGridScope.loader).toBeDefined();
  });
});
