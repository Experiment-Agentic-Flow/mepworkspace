import { waitForAsync, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SharedUserInterfaceMepLastEditModule } from './shared-user-interface-mep-last-edit.module';

describe('SharedUserInterfaceMepGridModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepLastEditModule],
    }).compileComponents();
  }));

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[1].scope).toEqual("mepGrid");
    expect(translocoScopes[1].loader).toBeDefined();
  });
});
