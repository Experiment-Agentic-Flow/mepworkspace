import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';

import { LicenseEffects } from './license.effects';
import * as LicenseActions from './license.actions';
import { LicenseService } from '../../services/license.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CheckoutLicense } from './license.actions';
import { LicenseType, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { MepLicenseConfig } from '../../config/mep-license.config';

describe('LicenseEffects', () => {
  let actions$: Observable<any>;
  let effects: LicenseEffects;
  let configStub: MepLicenseConfig;

  beforeEach(() => {
    const licenseServiceStub: LicenseService = <any>{
      getCustomers() {
        return of();
      },
      checkoutLicense() {
        return of();
      },
    };

    configStub = <any>{
      get coreFeature() {
        return 'FEA-MEP-CORE';
      },
      get licenseType() {
        return LicenseType.EmsNamed;
      },
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        LicenseEffects,
        DataPersistence,
        { provide: LicenseService, useFactory: () => licenseServiceStub },
        provideMockActions(() => actions$),
        {
          provide: MepLicenseConfig,
          useFactory: () => configStub,
        },
      ],
    });

    effects = TestBed.inject(LicenseEffects);
  });

  describe('checkoutLicense$', () => {
    it('should return LicenseCheckedOut when the service returns results', () => {
      const testLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const licenseService = TestBed.inject(LicenseService);
      spyOn(licenseService, 'checkoutLicense').and.returnValue(of(testLicense));

      actions$ = hot('a', { a: LicenseActions.CheckoutLicense({ customerId: 'test' }) });

      expect(effects.checkoutLicense$).toBeObservable(
        hot('a', { a: LicenseActions.CheckoutLicenseSuccess({ license: testLicense }) })
      );
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LicenseActions.CheckoutLicense({ customerId: 'test' }) });

      const restLicenseService = TestBed.inject(LicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(cold('#', {}, { error }));

      expect(effects.checkoutLicense$).toBeObservable(
        hot('a', { a: LicenseActions.CheckoutLicenseFailure({ error: error }) })
      );
    });
  });
});
