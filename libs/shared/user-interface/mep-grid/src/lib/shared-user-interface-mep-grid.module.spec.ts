import { waitForAsync, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SharedUserInterfaceMepGridModule } from './shared-user-interface-mep-grid.module';

describe('SharedUserInterfaceMepGridModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepGridModule],
    }).compileComponents();
  }));

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[0].scope).toEqual("mepGrid");
    expect(translocoScopes[0].loader).toBeDefined();
  });
});

describe('SharedUserInterfaceMepGridModule overrideTranslations', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepGridModule.overrideTranslations({})],
    }).compileComponents();
  }));

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[0].scope).toEqual("mepGrid");
    expect(translocoScopes[0].loader).toBeDefined();
  });
});
