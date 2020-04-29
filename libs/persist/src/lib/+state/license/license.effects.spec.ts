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
  LicenseLoadError
} from './license.actions';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { LogsFacade, LoggerConfig } from '@hcworkspace/logger';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { LicenseFacade } from './license.facade';
import { RestEstimateService } from '../estimates/estimatesservices/rest-estimate.service';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';

const loggerConfig: LoggerConfig = <any>{};

const logsFacade: LogsFacade = <any>{
  saveLog() {}
};

const mepFeatureServiceStub: MepFeatureService = <any>{
  requestFeatureFlags() {
    return of([
      'PriceSummary',
      'IndirectLabor',
      'BreakdownFactor',
      'TruestEventLog',
      'TruEst_MCAA_Labor',
      'TruEst_Schedule_Items',
      'TruEst_Takeoff_FullPricing',
      'TRUEST_ITEMMANAGER',
      'TruEst_TakeoffListMgmt'
    ]);
  }
};

const restLicenseServiceStub: RestLicenseService = <any>{
  getLicense() {
    return of({ licenseId: '', userId: '', email: '', customerId: '', sku: '' });
  }
};

const restEstimateServiceStub: RestEstimateService = <any>{};

describe('LicenseEffects', () => {
  let actions$: Observable<any>;
  let subject: LicenseEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        LicenseEffects,
        DataPersistence,
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: RestLicenseService, useFactory: () => restLicenseServiceStub },
        { provide: MepFeatureService, useFactory: () => mepFeatureServiceStub },
        { provide: RestEstimateService, useFactory: () => restEstimateServiceStub },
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

    it('should emit a LicenseLoadError when an error happens', () => {
      actions$ = hot('a', { a: new RequestInitialFeatureFlags() });

      const mepFeatureService = TestBed.get(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(cold('#', {}, error));
      expect(subject.requestFlagsWithoutGroup$).toBeObservable(hot('a', { a: new LicenseLoadError(error) }));
    });
  });
});
