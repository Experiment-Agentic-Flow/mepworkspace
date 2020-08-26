import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';
import { LicenseEffects } from './license.effects';
import {
  LicenseSingleLoaded,
  LoadSingleLicense,
  RequestInitialFeatureFlags,
  InitialFeatureFlagSuccess,
  LicenseLoadError,
  LoadFeatureFlagsByGroup,
  FeatureFlagSuccess,
  CheckoutLicense,
  LicenseCheckedOut,
  FeatureFlagError
} from './license.actions';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { RestEstimateService } from '@hcworkspace/hcui/estimates/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';
import { AuthFacade } from '../authenticate/auth.facade';

describe('LicenseEffects', () => {
  let actions$: Observable<any>;
  let subject: LicenseEffects;

  beforeEach(() => {
    const mepFeatureServiceStub: MepFeatureService = <any>{
      requestFeatureFlags() {
        return of(['FlagNr1Labor', 'FlagNr2EventLog', 'FlagNr3MCAA']);
      },
      getFeatureFlagsByGroup() {
        return of();
      }
    };

    const restLicenseServiceStub: RestLicenseService = <any>{
      getLicense() {
        return of({ licenseId: '', userId: '', email: '', customerId: '', sku: '' });
      },
      checkoutLicense() {
        return of();
      }
    };

    const restEstimateServiceStub: RestEstimateService = <any>{};

    const authFacade: AuthFacade = <any>{
      logout() {}
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        LicenseEffects,
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: RestLicenseService, useFactory: () => restLicenseServiceStub },
        { provide: MepFeatureService, useFactory: () => mepFeatureServiceStub },
        { provide: RestEstimateService, useFactory: () => restEstimateServiceStub },
        { provide: AuthFacade, useFactory: () => authFacade },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(LicenseEffects);
  });

  describe('loadLicense$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadSingleLicense('custId', 'sku') });
      expect(subject.loadLicense$).toBeObservable(
        hot('-a-|', { a: new LicenseSingleLoaded({ licenseId: '', userId: '', email: '', customerId: '', sku: '' }) })
      );
    });
  });

  describe('requestFlagsWithoutGroup$', () => {
    it('should return a InitialFeatureFlagSuccess action with the featureData result from the flags service', () => {
      const mepFeatureService = TestBed.get(MepFeatureService);
      const initialFlags = <any>['TruEst_Application_Settings', 'TruestEventLog'];
      const mepFeatureServiceSpy = spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(of(initialFlags));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      initialFlags.forEach(function(item) {
        expectedFlags[item] = true;
      });

      actions$ = of(new RequestInitialFeatureFlags());

      let resultFlags: any = null;
      subject.requestFlagsWithoutGroup$.subscribe(d => (resultFlags = d));

      expect(resultFlags).toEqual(new InitialFeatureFlagSuccess(expectedFlags));
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return InitialFeatureFlagSuccess with initial feature flags on RequestInitialFeatureFlags when the service returns no results', () => {
      const mepFeatureService = TestBed.get(MepFeatureService);
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(of(null));

      const expectedFlags: FeatureToggleData = initialFeatureData;

      actions$ = hot('a', { a: new RequestInitialFeatureFlags() });

      expect(subject.requestFlagsWithoutGroup$).toBeObservable(
        hot('a', { a: new InitialFeatureFlagSuccess(expectedFlags) })
      );
    });

    it('should emit a FeatureFlagError when an error happens', () => {
      actions$ = hot('a', { a: new RequestInitialFeatureFlags() });

      const mepFeatureService = TestBed.get(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(cold('#', {}, error));
      expect(subject.requestFlagsWithoutGroup$).toBeObservable(hot('a', { a: new FeatureFlagError() }));
    });
  });

  describe('loadFeatureFlagsByGroup$', () => {
    it('should return FeatureFlagSuccess with the feature flags on LoadFeatureFlagsByGroup when the service returns results', () => {
      const mepFeatureService = TestBed.get(MepFeatureService);
      const flagsByGroup = <any>['TruEst_Application_Settings', 'TruEst_UKLicense'];
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(of(flagsByGroup));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      flagsByGroup.forEach(function(item) {
        expectedFlags[item] = true;
      });

      actions$ = hot('a', { a: new LoadFeatureFlagsByGroup(<any>{}) });

      expect(subject.loadFeatureFlagsByGroup$).toBeObservable(hot('a', { a: new FeatureFlagSuccess(expectedFlags) }));
    });

    it('should return FeatureFlagSuccess with initial feature flags on LoadFeatureFlagsByGroup when the service returns no results', () => {
      const mepFeatureService = TestBed.get(MepFeatureService);
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(of(null));

      const expectedFlags: FeatureToggleData = initialFeatureData;

      actions$ = hot('a', { a: new LoadFeatureFlagsByGroup(<any>{}) });

      expect(subject.loadFeatureFlagsByGroup$).toBeObservable(hot('a', { a: new FeatureFlagSuccess(expectedFlags) }));
    });

    it('should emit a FeatureFlagError when an error occurs', () => {
      actions$ = hot('a', { a: new LoadFeatureFlagsByGroup(<any>{}) });

      const mepFeatureService = TestBed.get(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(cold('#', {}, error));

      expect(subject.loadFeatureFlagsByGroup$).toBeObservable(hot('a', { a: new FeatureFlagError() }));
    });
  });

  describe('checkoutLicense$', () => {
    it('should return LicenseCheckedOut on CheckoutLicense when the service returns results', () => {
      const restLicenseService = TestBed.get(RestLicenseService);
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(of(<any>{}));

      actions$ = hot('a', { a: new CheckoutLicense('sku') });

      expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new LicenseCheckedOut(<any>{}) }));
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new CheckoutLicense('sku') });

      const restLicenseService = TestBed.get(RestLicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(cold('#', {}, error));

      expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new LicenseLoadError(error) }));
    });
  });

  describe('featureFlagError$', () => {
    it('should call logout when there is a FeatureFlagError', () => {
      const authFacade = TestBed.get(AuthFacade);
      const spyOnLogout = spyOn(authFacade, 'logout');

      actions$ = of(new FeatureFlagError());
      subject.featureFlagError$.subscribe();

      expect(spyOnLogout).toHaveBeenCalledTimes(1);
    });
  });
});
