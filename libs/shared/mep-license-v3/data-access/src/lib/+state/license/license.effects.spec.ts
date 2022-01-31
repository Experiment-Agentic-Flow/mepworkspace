import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { DataPersistence, NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';

import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseType, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from '../../services/license.service';
import * as LicenseActions from './license.actions';
import { LicenseEffects } from './license.effects';
import { HttpResponse, HttpStatusCode } from '@angular/common/http';

describe('LicenseEffects', () => {
  let actions$: Observable<any>;
  let effects: LicenseEffects;
  let configStub: MepLicenseConfig;

  beforeEach(() => {
    const mepFeatureServiceStub: MepFeatureService = <any>{
      requestFeatureFlags() {
        return of(['FlagNr1Labor', 'FlagNr2EventLog', 'FlagNr3MCAA']);
      },
      getFeatureFlagsByGroup() {
        return of();
      },
    };

    const licenseServiceStub: LicenseService = <any>{
      getCustomers() {
        return of();
      },
      checkoutLicense() {
        return of();
      },
      renewLicense() {
        return of();
      },
      deleteLicense() {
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
        { provide: MepFeatureService, useFactory: () => mepFeatureServiceStub },
      ],
    });

    effects = TestBed.inject(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should return loadLicense when the service returns results', () => {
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

      actions$ = hot('a', { a: LicenseActions.loadLicense({ customerId: 'test' }) });

      expect(effects.loadLicense$).toBeObservable(
        hot('a', { a: LicenseActions.loadLicenseSuccess({ license: testLicense }) })
      );
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LicenseActions.loadLicense({ customerId: 'test' }) });

      const restLicenseService = TestBed.inject(LicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(cold('#', {}, { error }));

      expect(effects.loadLicense$).toBeObservable(hot('a', { a: LicenseActions.loadLicenseFailure({ error: error }) }));
    });
  });

  describe('loadFeatureFlags$', () => {
    it('should return loadLicense when the service returns results', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const licenseEffects = TestBed.inject(LicenseEffects);
      const initialFlags = <any>['TruestEventLog'];
      const mepFeatureServiceSpy = spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(of(initialFlags));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      initialFlags.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = of(LicenseActions.loadInitialFeatureFlags());

      let resultFlags: any = null;
      licenseEffects.loadFeatureFlags$.subscribe((d) => (resultFlags = d));

      expect(resultFlags).toEqual(LicenseActions.loadInitialFeatureFlagsSuccess({ flags: expectedFlags }));
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a FeatureFlagError when an error happens', () => {
      const licenseEffects = TestBed.inject(LicenseEffects);

      actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlags() });

      const mepFeatureService = TestBed.inject(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(cold('#', {}, { error: error }));
      expect(licenseEffects.loadFeatureFlags$).toBeObservable(
        hot('a', { a: LicenseActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroup', () => {
    it('should return loadFeatureFlagsByGroupSuccess with the feature flags on LoadFeatureFlagsByGroup when the service returns results', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const licenseEffects = TestBed.inject(LicenseEffects);
      const flagsByGroup = <any>['TruEst_UKLicense'];
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(of(flagsByGroup));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      flagsByGroup.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsByGroup(<any>{}) });

      expect(licenseEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFlags }) })
      );
    });

    it('should emit a FeatureFlagError when an error occurs', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const licenseEffects = TestBed.inject(LicenseEffects);
      const error = 'error!';
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(cold('#', {}, { error: error }));

      actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsByGroup(<any>{}) });

      expect(licenseEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: LicenseActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('renewLicense$', () => {
    it('should return renewLicenseSuccess when the service returns results', () => {
      const testLicense: TrimbleLicense = {
        id: 'test',
        acountName: 'test',
        features: [],
        accountId: 'test',
        Uuid: 'test',
        mepLicenseExpiry: new Date(),
      };
      const licenseService = TestBed.inject(LicenseService);
      spyOn(licenseService, 'renewLicense').and.returnValue(of(testLicense));

      actions$ = hot('a', { a: LicenseActions.renewLicense({ licenseId: 'test' }) });

      expect(effects.renewLicense$).toBeObservable(
        hot('a', { a: LicenseActions.renewLicenseSuccess({ license: testLicense }) })
      );
    });

    it('should return renewLicenseFailure when an error occurs in licenseService', () => {
      const licenseService = TestBed.inject(LicenseService);
      const error = 'error';
      spyOn(licenseService, 'renewLicense').and.returnValue(cold('#', {}, { error }));

      actions$ = hot('a', { a: LicenseActions.renewLicense({ licenseId: 'test' }) });

      expect(effects.renewLicense$).toBeObservable(
        hot('a', { a: LicenseActions.renewLicenseFailure({ error: error }) })
      );
    });
  });

  describe('deleteLicense$', () => {
    it('should return deleteLicenseSuccess when the service returns an empty response', () => {
      const httpResponse = new HttpResponse({
        body: null,
        headers: null,
        status: HttpStatusCode.NoContent,
        statusText: '',
        url: '',
      });
      const licenseService = TestBed.inject(LicenseService);
      spyOn(licenseService, 'deleteLicense').and.returnValue(of(httpResponse));

      actions$ = hot('a', { a: LicenseActions.deleteLicense({ licenseId: 'test' }) });

      expect(effects.deleteLicense$).toBeObservable(hot('a', { a: LicenseActions.deleteLicenseSuccess() }));
    });

    it('should return deleteLicenseFailure when an error occurs in licenseService', () => {
      const licenseService = TestBed.inject(LicenseService);
      const error = 'error';
      spyOn(licenseService, 'deleteLicense').and.returnValue(cold('#', {}, { error }));

      actions$ = hot('a', { a: LicenseActions.deleteLicense({ licenseId: 'test' }) });

      expect(effects.deleteLicense$).toBeObservable(
        hot('a', { a: LicenseActions.deleteLicenseFailure({ error: error }) })
      );
    });
  });
});
