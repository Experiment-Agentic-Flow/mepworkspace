import { HttpResponse, HttpStatusCode } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, ReplaySubject, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from '../../services/license.service';
import { CustomerFacade } from '../customer/customer.facade';
import * as LicenseActions from './license.actions';
import { LicenseEffects } from './license.effects';
import { LicenseFacade } from './license.facade';

describe('LicenseEffects', () => {
  let actions$: Observable<any>;
  let configStub: MepLicenseConfig;
  let featureFlagsService: MepFeatureService;

  beforeEach(() => {
    featureFlagsService = MockService(MepFeatureService, {
      requestFeatureFlags() {
        return of(['FlagNr1Labor', 'FlagNr2EventLog', 'FlagNr3MCAA']);
      },
      getFeatureFlagsByGroup() {
        return of();
      },
    });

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
      features: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
    };

    const customerFacadeStub: CustomerFacade = <any>{
      customer$: of(<any>[{}]),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      isEmsV4$: of(false),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        LicenseEffects,
        { provide: LicenseService, useFactory: () => licenseServiceStub },
        provideMockActions(() => actions$),
        {
          provide: MepLicenseConfig,
          useFactory: () => configStub,
        },
        { provide: MepFeatureService, useFactory: () => featureFlagsService },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  describe('loadLicense$', () => {
    [true, false].forEach((isEmsv4) => {
      it('should return loadLicense when the service returns results', () => {
        const expectedAccountId = 'accountId_test';
        const expectedFeature = 'feature_test';
        const expectedSku = 'feature_sku';
        const expectedUuid = 'feature_uuid';
        const expectedCustomerName = 'customer1';
        const expectedLicenseType = LicenseType.EmsNamed;

        const customerFacade = TestBed.inject(CustomerFacade);
        customerFacade.customer$ = of(<any>{
          id: expectedAccountId,
          name: expectedCustomerName,
          ebsAccountNumber: '',
          licenseType: expectedLicenseType,
          sku: expectedSku,
          feature: expectedFeature,
          uuid: expectedUuid,
        });
        const testLicense: TrimbleLicense = {
          id: '123_test',
          accountName: expectedCustomerName,
          features: [expectedFeature],
          accountId: expectedAccountId,
          uuid: expectedUuid,
          expires: new Date(),
          productSku: expectedSku,
        };
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isEmsV4$ = of(isEmsv4);

        const licenseService = TestBed.inject(LicenseService);
        const checkoutLicenseSpy = jest.spyOn(licenseService, 'checkoutLicense').mockReturnValue(of(testLicense));

        actions$ = hot('a', {
          a: LicenseActions.loadLicense(<any>{ customerId: expectedAccountId, licenseType: 'EmsNamed' }),
        });

        const expectedLicenseOnCheckout: any = {
          licenseType: expectedLicenseType,
          deviceId: '0',
          accountId: expectedAccountId,
          coreFeature: expectedFeature,
        };
        const effects = TestBed.inject(LicenseEffects);

        expect(effects.loadLicense$).toBeObservable(
          hot('a', { a: LicenseActions.loadLicenseSuccess({ license: testLicense }) })
        );
        expect(checkoutLicenseSpy).toHaveBeenCalledTimes(1);
        expect(checkoutLicenseSpy).toHaveBeenCalledTimes(1);
        expect(checkoutLicenseSpy).toHaveBeenCalledWith(expectedLicenseOnCheckout, isEmsv4);
      });
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LicenseActions.loadLicense(<any>{ customerId: 'test', licenseType: 'EmsNamed' }) });

      const restLicenseService = TestBed.inject(LicenseService);
      const error = 'error!';
      jest.spyOn(restLicenseService, 'checkoutLicense').mockReturnValue(cold('#', {}, { error }));
      const effects = TestBed.inject(LicenseEffects);

      expect(effects.loadLicense$).toBeObservable(hot('a', { a: LicenseActions.loadLicenseFailure({ error: error }) }));
    });
  });

  describe('automaticPoolLicenseRefresh$', () => {
    [true, false].forEach((isEmsv4) => {
      it('should ONLY refresh the pool license when the time to expiry falls below the threshold of 5 minutes', fakeAsync(() => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isEmsV4$ = of(isEmsv4);

        const licenseService = TestBed.inject(LicenseService);
        const expectedLicenseId = 'id-license';
        const trimbleLicense: TrimbleLicense = {
          id: expectedLicenseId,
          accountName: 'account-name',
          features: [],
          accountId: 'account-id',
          uuid: 'uuid',
          expires: new Date(),
          productSku: '',
        };

        licenseService.renewLicense = jest.fn().mockReturnValue(of(trimbleLicense));

        const expiryAboveThreshold = new Date();
        expiryAboveThreshold.setMinutes(expiryAboveThreshold.getMinutes() + 15);

        trimbleLicense.expires = expiryAboveThreshold;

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
        expect(licenseService.renewLicense).toHaveBeenCalledTimes(1);
        expect(licenseService.renewLicense).toHaveBeenCalledWith(expectedLicenseId, isEmsv4);
      }));
    });

    it('should continue to monitor pool license for expiry after a license refresh occurs', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();
      const licenseService = TestBed.inject(LicenseService);

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(),
        productSku: '',
      };

      licenseService.renewLicense = jest.fn().mockReturnValue(of(trimbleLicense));

      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4); // 4 minutes from current time will fall below the 5 minute threshold
      trimbleLicense.expires = expiryBelowThreshold;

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
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(),
        productSku: '',
      };

      licenseService.renewLicense = jest.fn().mockReturnValue(of(trimbleLicense));

      const expiryAboveThreshold = new Date();
      expiryAboveThreshold.setMinutes(expiryAboveThreshold.getMinutes() + 15);

      trimbleLicense.expires = expiryAboveThreshold;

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
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(),
        productSku: '',
      };

      let refreshAttempts = 0;
      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jest.fn().mockImplementation(() => {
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
      trimbleLicense.expires = expiryBelowThreshold;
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
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(),
        productSku: '',
      };
      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jest.fn().mockImplementation(() => {
        return throwError({ error: 'license-refresh-failed' });
      });

      const results = [];
      const subject = TestBed.inject(LicenseEffects);
      subject.automaticPoolLicenseRefresh$.subscribe((action) => results.push(action));

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      trimbleLicense.expires = expiryBelowThreshold;
      actionsSubject.next(LicenseActions.renewLicenseSuccess({ license: trimbleLicense }));
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(LicenseActions.renewLicenseFailure({ error: 'license-refresh-failed' }));
    }));

    it('should NOT refresh the license when the mepLicenseExpiry is null', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: null,
        productSku: '',
      };

      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jest.fn().mockReturnValue(of({}));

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
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(2020, 1, 1), // in past
        productSku: '',
      };

      const licenseService = TestBed.inject(LicenseService);
      licenseService.renewLicense = jest.fn().mockReturnValue(of({}));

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
      const mepFeatureServiceSpy = jest
        .spyOn(mepFeatureService, 'requestFeatureFlags')
        .mockReturnValue(of(initialFlags));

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
      jest.spyOn(mepFeatureService, 'requestFeatureFlags').mockReturnValue(cold('#', {}, { error: error }));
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
      jest.spyOn(mepFeatureService, 'getFeatureFlagsByGroup').mockReturnValue(of(flagsByGroup));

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
      jest.spyOn(mepFeatureService, 'getFeatureFlagsByGroup').mockReturnValue(cold('#', {}, { error: error }));

      actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsByGroup(<any>{}) });

      expect(licenseEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: LicenseActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroups$', () => {
    it('should get feature flags for every group and combine them (flag is on if provided by at least one group)', () => {
      const region = 'US';
      const customerId = 'test-customer-id';
      jest.spyOn(featureFlagsService, 'getFeatureFlagsByGroup').mockImplementation((group) => {
        if (group === region) {
          return of(['CommonFlag', 'RegionFlag']);
        }
        if (group === customerId) {
          return of(['CommonFlag', 'CustomerFlag']);
        }
      });

      actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsByGroups({ groups: [region, customerId] }) });
      const licenseEffects = TestBed.inject(LicenseEffects);

      const expectedFlags = { ...initialFeatureData, CommonFlag: true, RegionFlag: true, CustomerFlag: true };
      expect(licenseEffects.loadFeatureFlagsByGroups$).toBeObservable(
        hot('a', { a: LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFlags }) })
      );
    });
  });

  describe('deleteLicense$', () => {
    [true, false].forEach((isEmsv4) => {
      it('should return deleteLicenseSuccess when the service returns an empty response', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isEmsV4$ = of(isEmsv4);

        const httpResponse = new HttpResponse({
          body: null,
          headers: null,
          status: HttpStatusCode.NoContent,
          statusText: '',
          url: '',
        });
        const licenseService = TestBed.inject(LicenseService);
        const deleteLicenseSpy = jest.spyOn(licenseService, 'deleteLicense').mockReturnValue(of(httpResponse));
        const expectedLicenseId = 'license_id_test';

        actions$ = hot('a', { a: LicenseActions.deleteLicense({ licenseId: expectedLicenseId }) });
        const effects = TestBed.inject(LicenseEffects);

        expect(effects.deleteLicense$).toBeObservable(hot('a', { a: LicenseActions.deleteLicenseSuccess() }));
        expect(deleteLicenseSpy).toHaveBeenCalledTimes(1);
        expect(deleteLicenseSpy).toHaveBeenCalledWith(expectedLicenseId, isEmsv4);
      });

      it('should return deleteLicenseFailure when an error occurs in licenseService', () => {
        const licenseService = TestBed.inject(LicenseService);
        const error = 'error';
        jest.spyOn(licenseService, 'deleteLicense').mockReturnValue(cold('#', {}, { error }));

        actions$ = hot('a', { a: LicenseActions.deleteLicense({ licenseId: 'test' }) });
        const effects = TestBed.inject(LicenseEffects);

        expect(effects.deleteLicense$).toBeObservable(
          hot('a', { a: LicenseActions.deleteLicenseFailure({ error: error }) })
        );
      });
    });
  });
});
