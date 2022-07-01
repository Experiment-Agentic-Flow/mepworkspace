import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { DataPersistence, NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { HttpResponse, HttpStatusCode } from '@angular/common/http';
import { catchError } from 'rxjs/operators';

import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseType, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from '../../services/license.service';
import * as LicenseActions from './license.actions';
import { LicenseEffects } from './license.effects';
import { CustomerFacade } from '../customer/customer.facade';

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
      features: [{coreFeature:"FEA-MEP-CORE",licenseType: LicenseType.EmsNamed}]
    };

    const customerFacadeStub: CustomerFacade = <any>{
      customer$: of(<any>[{}]),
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
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });

    effects = TestBed.inject(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should return loadLicense when the service returns results', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>
        {
          id: 'test',
          name: 'customer1',
          ebsAccountNumber: '',
          licenseType: LicenseType.EmsNamed,
          sku: 'sku-product-1',
          feature: 'FEA-MEP-CORE',
        });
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

      actions$ = hot('a', { a: LicenseActions.loadLicense(<any>{ customerId: 'test',licenseType:"EmsNamed" }) });

      expect(effects.loadLicense$).toBeObservable(
        hot('a', { a: LicenseActions.loadLicenseSuccess({ license: testLicense }) })
      );
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      // const customerFacade = TestBed.inject(CustomerFacade);
      // customerFacade.customer$ = of(<any>
      //   [{
      //     id: 'test',
      //     name: 'customer1',
      //     ebsAccountNumber: '',
      //     licenseType: LicenseType.EmsNamed,
      //     sku: 'sku-product-1',
      //     feature: 'FEA-MEP-CORE',
      //   }]);
      actions$ = hot('a', { a: LicenseActions.loadLicense(<any>{ customerId: 'test', licenseType:"EmsNamed" }) });

      const restLicenseService = TestBed.inject(LicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(cold('#', {}, { error }));

      expect(effects.loadLicense$).toBeObservable(hot('a', { a: LicenseActions.loadLicenseFailure({ error: error }) }));
    });
  });

  describe('automaticPoolLicenseRefresh$', () => {
    it('should ONLY refresh the pool license when the time to expiry falls below the threshold of 5 minutes', fakeAsync(() => {
      const licenseService = TestBed.inject(LicenseService);
      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date()
      }

      licenseService.renewLicense = jasmine
        .createSpy('renewLicense')
        .and.returnValue(of(trimbleLicense));

      const expiryAboveThreshold = new Date();
      expiryAboveThreshold.setMinutes(expiryAboveThreshold.getMinutes() + 15);

      trimbleLicense.mepLicenseExpiry = expiryAboveThreshold;

      actions$ = of(LicenseActions.loadLicenseSuccess({ license: trimbleLicense }));

      const subject = TestBed.inject(LicenseEffects);
      const results = [];
      subject.automaticPoolLicenseRefresh$.subscribe((action) => results.push(action));
      tick(5 * 60 * 1000);

      expect(subject.maxPooledLicenseRenewalLimit).toEqual(0);
      expect(results.length).toEqual(0);

      tick(15 * 60 * 1000);

      expect(results.length).toEqual(1);

      expect(results[0]).toEqual(LicenseActions.renewLicenseSuccess({ license: trimbleLicense }));
      expect(subject.maxPooledLicenseRenewalLimit).toEqual(1);
    }));

    it('should continue to monitor pool license for expiry after a license refresh occurs', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();
      const licenseService = TestBed.inject(LicenseService);

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date()
      }

      licenseService.renewLicense = jasmine
        .createSpy('renewLicense')
        .and.returnValue(of(trimbleLicense));

      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4); // 4 minutes from current time will fall below the 5 minute threshold
      trimbleLicense.mepLicenseExpiry = expiryBelowThreshold;

      actionsSubject.next(LicenseActions.loadLicenseSuccess({ license: trimbleLicense })); // inital license at bootstrap
      tick(1);

      actionsSubject.next(LicenseActions.renewLicenseSuccess({ license: trimbleLicense }));
      tick(1);

      expect(licenseService.renewLicense).toHaveBeenCalledTimes(2);
    }));

    it('should return renewLicenseFailureCausedByInactivity after x configured success renewal', fakeAsync(() => {
      const licenseService = TestBed.inject(LicenseService);
      const mepLicenseConfig = TestBed.inject(MepLicenseConfig);

      mepLicenseConfig.maxPooledLicenseRenewalLimit = 2;

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date()
      }

      licenseService.renewLicense = jasmine
        .createSpy('renewLicense')
        .and.returnValue(of(trimbleLicense));

      const expiryAboveThreshold = new Date();
      expiryAboveThreshold.setMinutes(expiryAboveThreshold.getMinutes() + 15);

      trimbleLicense.mepLicenseExpiry = expiryAboveThreshold;

      actions$ = of(LicenseActions.loadLicenseSuccess({ license: trimbleLicense }));

      const subject = TestBed.inject(LicenseEffects);
      subject.maxPooledLicenseRenewalLimit = mepLicenseConfig.maxPooledLicenseRenewalLimit + 1;
      const results = [];
      subject.automaticPoolLicenseRefresh$.subscribe((action) => results.push(action));
      tick(5 * 60 * 1000);

      expect(results.length).toEqual(0);

      tick(15 * 60 * 1000);

      expect(results.length).toEqual(1);

      expect(results[0]).toEqual(LicenseActions.renewLicenseFailureCausedByInactivity());
    }));

    it('should retry the license refresh on failure for up to 5 times with a delay between attempts', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date()
      }

      let refreshAttempts = 0;
      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jasmine.createSpy('renewLicense').and.callFake(() => {
        return throwError('license-refresh-failed').pipe(
          catchError((err) => {
            refreshAttempts++;
            return throwError(err);
          })
        );
      });

      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      trimbleLicense.mepLicenseExpiry = expiryBelowThreshold;
      actionsSubject.next(LicenseActions.loadLicenseSuccess({ license: trimbleLicense }));
      const oneMin = 1 * 60 * 1000;
      tick(oneMin);
      expect(refreshAttempts).toEqual(2);
      tick(oneMin);
      expect(refreshAttempts).toEqual(3);
      tick(oneMin);
      expect(refreshAttempts).toEqual(4);
      tick(oneMin);
      expect(refreshAttempts).toEqual(5);
      tick(oneMin);
      expect(refreshAttempts).toEqual(5);
    }));

    it('should dispatch a license refresh failure action', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date()
      }
      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jasmine.createSpy('renewLicense').and.callFake(() => {
        return throwError({ error: 'license-refresh-failed' });
      });

      const results = [];
      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe((action) => results.push(action));

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      trimbleLicense.mepLicenseExpiry = expiryBelowThreshold;
      actionsSubject.next(LicenseActions.renewLicenseSuccess({ license: trimbleLicense }));
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(
        LicenseActions.renewLicenseFailure({ error: 'license-refresh-failed' })
      );
    }));

    it('should NOT refresh the license when the mepLicenseExpiry is null', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: null
      }

      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jasmine.createSpy('renewLicense').and.returnValue(of({}));

      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(LicenseActions.loadLicenseSuccess({ license: trimbleLicense }));
      tick(1);

      expect(licenseService.renewLicense).not.toHaveBeenCalled();
    }));

    it('should NOT refresh the license when the mepLicenseExpiry date is in the past', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const now = new Date();
      const yesterday = new Date(now);

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        acountName: 'account-name',
        features: [],
        accountId: 'account-id',
        Uuid: 'uuid',
        mepLicenseExpiry: new Date(2020, 1, 1) // in past
      }

      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jasmine.createSpy('renewLicense').and.returnValue(of({}));

      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(LicenseActions.loadLicenseSuccess({ license: trimbleLicense }));
      tick(1);

      expect(licenseService.renewLicense).not.toHaveBeenCalled();
    }));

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
