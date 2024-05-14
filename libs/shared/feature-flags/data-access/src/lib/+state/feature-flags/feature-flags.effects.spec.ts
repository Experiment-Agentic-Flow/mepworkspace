import { HttpResponse, HttpStatusCode } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, ReplaySubject, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';



import * as FeatureFlagsActions from './feature-flags.actions';
import { FeatureFlagsEffects } from './feature-flags.effects';
import { FeatureFlagsFacade } from './feature-flags.facade';
import { MepFeatureService } from '../../services/feature-flags.service';

describe('FeatureFlagsEffects', () => {
  let actions$: Observable<any>;
  let featureFlagsService: MepFeatureService;
  const featureFlagServiceResponse: string[] = ['TruEst_UKLicense', 'TruEst_LMP', 'TruEst_HVAC', 'TruEst_DEV_2DTakeoffCanvasSeparateWindow']
  const applicationSpecificFeatureFlags: string[] = ['TruEst_UKLicense', 'TruEst_DEV_2DTakeoffCanvasSeparateWindow']
  const expectedFeatureFlagData = { TruEst_UKLicense: true, TruEst_DEV_2DTakeoffCanvasSeparateWindow: true } as FeatureToggleData;

  beforeEach(() => {
    featureFlagsService = MockService(MepFeatureService, {
      requestFeatureFlags() {
        return of();
      },
      getFeatureFlagsByGroup() {
        return of();
      },
    });

    const featureFlagsFacadeStub: FeatureFlagsFacade = <any>{
      isEmsV4$: of(false),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        FeatureFlagsEffects,
        provideMockActions(() => actions$),
        { provide: MepFeatureService, useFactory: () => featureFlagsService },
        { provide: FeatureFlagsFacade, useFactory: () => featureFlagsFacadeStub },
      ],
    });
  });

  describe('loadFeatureFlags$', () => {
    it('should return featureFlagData when the service returns results', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const mepFeatureServiceSpy = spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(of(featureFlagServiceResponse));

      actions$ = of(FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: applicationSpecificFeatureFlags }));

      let resultFlags: any = null;
      featureFlagsEffects.loadFeatureFlags$.subscribe((d) => (resultFlags = d));

      expect(resultFlags).toEqual(FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: expectedFeatureFlagData }));
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a FeatureFlagError when an error happens', () => {
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);

      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: applicationSpecificFeatureFlags }) });

      const mepFeatureService = TestBed.inject(MepFeatureService);
      const error = 'error!';
      spyOn(mepFeatureService, 'requestFeatureFlags').and.returnValue(cold('#', {}, { error: error }));
      expect(featureFlagsEffects.loadFeatureFlags$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroup', () => {
    it('should return loadFeatureFlagsByGroupSuccess with the feature flags on LoadFeatureFlagsByGroup when the service returns results', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(of(featureFlagServiceResponse));

      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroup({region: 'UK', applicationSpecificFeatureFlags: applicationSpecificFeatureFlags})});

      expect(featureFlagsEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFeatureFlagData }) })
      );
    });

    it('should emit a FeatureFlagError when an error occurs', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const error = 'error!';
      spyOn(mepFeatureService, 'getFeatureFlagsByGroup').and.returnValue(cold('#', {}, { error: error }));

      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroup({region: 'UK', applicationSpecificFeatureFlags: applicationSpecificFeatureFlags}) });

      expect(featureFlagsEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroups$', () => {
    it('should get feature flags for every group and combine them (flag is on if provided by at least one group)', () => {
      const regionResponse = ['TruEst_UKLicense', 'TruEst_DEV_NECALabor', 'TruEst_LineItemAttachments'];
      const customerIdResponse = ['TruEst_UKLicense', 'SX_DEV_CreateBOM', 'TruEst_HVAC'];
      const expectedResponse = {
        TruEst_UKLicense: true,
        TruEst_LineItemAttachments: true,
        TruEst_HVAC: true
      } as FeatureToggleData;
      const applicationFeatureFlags = ['TruEst_UKLicense', 'TruEst_HVAC', 'TruEst_LineItemAttachments'];
      const region = 'US';
      const customerId = 'test-customer-id';
      spyOn(featureFlagsService, 'getFeatureFlagsByGroup').and.callFake((group) => {
        if (group === region) {
          return of(regionResponse);
        }
        if (group === customerId) {
          return of(customerIdResponse);
        }
      });

      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroups({ groups: [region, customerId], applicationSpecificFeatureFlags: applicationFeatureFlags }) });
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);

      expect(featureFlagsEffects.loadFeatureFlagsByGroups$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedResponse }) })
      );
    });
  });
});
