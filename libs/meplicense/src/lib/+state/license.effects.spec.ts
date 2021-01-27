import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';
import { LicenseEffects } from './license.effects';
import {
  RequestInitialFeatureFlags,
  InitialFeatureFlagSuccess,
  LicenseLoadError,
  LoadFeatureFlagsByGroup,
  FeatureFlagsByGroupSuccess,
  CheckoutLicense,
  LicenseCheckedOut,
  FeatureFlagError,
  ValidateLicense,
  LicenseValid,
  ValidationError,
  RequestTrial,
  TrialRequestSuccess,
  TrialRequestError
} from './license.actions';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { RestEstimateService } from '@hcworkspace/hcui/estimates/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';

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
      },
      validateLicense(){
        return of();
      },
      requestTrial(){
        return of();
      }

    };

    const restEstimateServiceStub: RestEstimateService = <any>{};

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        LicenseEffects,
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: RestLicenseService, useFactory: () => restLicenseServiceStub },
        { provide: MepFeatureService, useFactory: () => mepFeatureServiceStub },
        { provide: RestEstimateService, useFactory: () => restEstimateServiceStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.inject(LicenseEffects);
  });

  describe('requestFlagsWithoutGroup$', () => {
    it('should return a InitialFeatureFlagSuccess action with the featureData result from the flags service', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const initialFlags = <any>['TruEst_Application_Settings', 'TruestEventLog'];
      const mepFeatureServiceSpy = spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(of(initialFlags));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      initialFlags.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = of(new RequestInitialFeatureFlags());

      let resultFlags: any = null;
      subject.requestFlagsWithoutGroup$.subscribe(d => (resultFlags = d));

      expect(resultFlags).toEqual(new InitialFeatureFlagSuccess(expectedFlags));
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a FeatureFlagError when an error happens', () => {
      actions$ = hot('a', { a: new RequestInitialFeatureFlags() });

      const mepFeatureService = TestBed.inject(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(cold('#', {}, error));
      expect(subject.requestFlagsWithoutGroup$).toBeObservable(hot('a', { a: new FeatureFlagError() }));
    });
  });

  describe('loadFeatureFlagsByGroup$', () => {
    it('should return FeatureFlagSuccess with the feature flags on LoadFeatureFlagsByGroup when the service returns results', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const flagsByGroup = <any>['TruEst_Application_Settings', 'TruEst_UKLicense'];
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(of(flagsByGroup));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      flagsByGroup.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = hot('a', { a: new LoadFeatureFlagsByGroup(<any>{}) });

      expect(subject.loadFeatureFlagsByGroup$).toBeObservable(hot('a', { a: new FeatureFlagsByGroupSuccess(expectedFlags) }));
    });

    it('should emit a FeatureFlagError when an error occurs', () => {
      actions$ = hot('a', { a: new LoadFeatureFlagsByGroup(<any>{}) });

      const mepFeatureService = TestBed.inject(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(cold('#', {}, error));

      expect(subject.loadFeatureFlagsByGroup$).toBeObservable(hot('a', { a: new FeatureFlagError() }));
    });
  });

  describe('checkoutLicense$', () => {
    it('should return LicenseCheckedOut when the service returns results', () => {
      const restLicenseService = TestBed.inject(RestLicenseService);
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(of(<any>{}));

      actions$ = hot('a', { a: new CheckoutLicense('sku') });

      expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new LicenseCheckedOut(<any>{}) }));
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new CheckoutLicense('sku') });

      const restLicenseService = TestBed.inject(RestLicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'checkoutLicense').and.returnValue(cold('#', {}, error));

      expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new LicenseLoadError(error) }));
    });
  });

  describe('validateLicense$', () => {
    it('should return LicenseValid action when the service returns a result that hasnt a ValidationError ', () => {
      const restLicenseService = TestBed.inject(RestLicenseService);
      spyOn(restLicenseService, 'validateLicense').and.returnValue(of(<any>{}));

      actions$ = hot('a', { a: new ValidateLicense() });

      expect(subject.validateLicense$).toBeObservable(hot('a', { a: new LicenseValid() }));
    });

    it('should return a ValidationError action when the service returns a result that has a ValidationError ', () => {
      const restLicenseService = TestBed.inject(RestLicenseService);
      spyOn(restLicenseService, 'validateLicense').and.returnValue(of(<any>{name: "ValidationError"}));

      actions$ = hot('a', { a: new ValidateLicense() });

      expect(subject.validateLicense$).toBeObservable(hot('a', { a: new ValidationError() }));
    });

    it('should emit a LicenseLoadError when an error occurs', () => {
      const restLicenseService = TestBed.inject(RestLicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'validateLicense').and.returnValue(cold('#', {}, error));

      actions$ = hot('a', { a: new ValidateLicense() });

      expect(subject.validateLicense$).toBeObservable(hot('a', { a: new LicenseLoadError('') }));
    });
  });

  describe('requestTrial$', () => {
    it('should return a TrialRequestSuccess when the service returns results', () => {
      const restLicenseService = TestBed.inject(RestLicenseService);
      spyOn(restLicenseService, 'requestTrial').and.returnValue(of(<any>{}));

      actions$ = hot('a', { a: new RequestTrial() });

      expect(subject.requestTrial$).toBeObservable(hot('a', { a: new TrialRequestSuccess()}));
    });

    it('should emit a TrialRequestError when an error occurs', () => {
      actions$ = hot('a', { a: new RequestTrial() });

      const restLicenseService = TestBed.inject(RestLicenseService);
      const error = 'error!';
      spyOn(restLicenseService, 'requestTrial').and.returnValue(cold('#', {}, error));

      expect(subject.requestTrial$).toBeObservable(hot('a', { a: new TrialRequestError(error) }));
    });
  });

});
