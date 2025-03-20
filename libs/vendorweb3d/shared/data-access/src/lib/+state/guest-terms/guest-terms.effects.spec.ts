import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dGuestTermsEffects } from './guest-terms.effects';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as GuestTermsActions from './guest-terms.actions';
import { Store } from '@ngrx/store';

describe('Product Effects', () => {
  let actions$: ReplaySubject<number>;
  let effects: Vendorweb3dGuestTermsEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dGuestTermsEffects,
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dGuestTermsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dGuestTermsEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch guestTermsEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: GuestTermsActions.guestTermsEffectsInit.type });
    });
  });
});
