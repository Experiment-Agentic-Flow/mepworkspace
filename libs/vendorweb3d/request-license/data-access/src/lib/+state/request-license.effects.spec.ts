import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dRequestLicenseEffects } from './request-license.effects';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as RequestLicenseActions from './request-license.actions';
import { Store } from '@ngrx/store';

describe('Product Effects', () => {
  let actions$: ReplaySubject<number>;
  let effects: Vendorweb3dRequestLicenseEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dRequestLicenseEffects,
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dRequestLicenseEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dRequestLicenseEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch requestedLicenseEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: RequestLicenseActions.requestedLicenseEffectsInit.type });
    });
  });
});
