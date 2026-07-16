import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';

import { MepFeatureService } from '../../services/feature-flags.service';
import * as FeatureFlagsActions from './feature-flags.actions';
import { FeatureFlagsEffects } from './feature-flags.effects';
import { FeatureFlagsFacade } from './feature-flags.facade';

describe('FeatureFlagsEffects', () => {
  let actions$: Observable<any>;
  let featureFlagsService: MepFeatureService;
  const featureFlagServiceResponse: string[] = ['TruEst_UKLicense', 'TruEst_HVAC'];
  const applicationSpecificFeatureFlags: string[] = ['TruEst_UKLicense'];
  const expectedFeatureFlagData = { TruEst_UKLicense: true } as FeatureToggleData;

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
    it('should return featureFlagData specifc to an application when the service returns results and applicationSpecificFeatureFlags is not null', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const mepFeatureServiceSpy = jest
        .spyOn(mepFeatureService, 'requestFeatureFlags')
        .mockReturnValue(of(featureFlagServiceResponse));

      actions$ = of(
        FeatureFlagsActions.loadInitialFeatureFlags({
          applicationSpecificFeatureFlags: applicationSpecificFeatureFlags,
        })
      );

      let resultFlags: any = null;
      featureFlagsEffects.loadFeatureFlags$.subscribe((d) => (resultFlags = d));

      expect(resultFlags).toEqual(
        FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: expectedFeatureFlagData })
      );
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return all featureFlagData when the service returns results and applicationSpecificFeatureFlags is null', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const initialFlags = <any>['TruestEventLog'];
      const mepFeatureServiceSpy = jest
        .spyOn(mepFeatureService, 'requestFeatureFlags')
        .mockReturnValue(of(initialFlags));
      const expectedFlags: FeatureToggleData = initialFeatureData;
      initialFlags.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = of(FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }));

      let resultFlags: any = null;
      featureFlagsEffects.loadFeatureFlags$.subscribe((d) => (resultFlags = d));

      expect(resultFlags).toEqual(FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: expectedFlags }));
      expect(mepFeatureServiceSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit a FeatureFlagError when an error happens', () => {
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadInitialFeatureFlags({
          applicationSpecificFeatureFlags: applicationSpecificFeatureFlags,
        }),
      });

      const mepFeatureService = TestBed.inject(MepFeatureService);
      const error = 'error!';
      jest.spyOn(mepFeatureService, 'requestFeatureFlags').mockReturnValue(cold('#', {}, { error: error }));
      expect(featureFlagsEffects.loadFeatureFlags$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroup', () => {
    it(`should return loadFeatureFlagsByGroupSuccess with the application specific feature flags on LoadFeatureFlagsByGroup
       when the service returns results and applicationSpecificFeatureFlags is not null`, () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      jest.spyOn(mepFeatureService, 'getFeatureFlagsByGroup').mockReturnValue(of(featureFlagServiceResponse));

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroup({
          region: 'UK',
          applicationSpecificFeatureFlags: applicationSpecificFeatureFlags,
        }),
      });

      expect(featureFlagsEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFeatureFlagData }) })
      );
    });

    it(`should return loadFeatureFlagsByGroupSuccess with all feature flags on LoadFeatureFlagsByGroup
      when the service returns results and applicationSpecificFeatureFlags is not null`, () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const flagsByGroup = <any>['TruEst_UKLicense'];
      jest.spyOn(mepFeatureService, 'getFeatureFlagsByGroup').mockReturnValue(of(flagsByGroup));

      const expectedFlags: FeatureToggleData = initialFeatureData;
      flagsByGroup.forEach(function (item) {
        expectedFlags[item] = true;
      });

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroup({ region: 'UK', applicationSpecificFeatureFlags: null }),
      });

      expect(featureFlagsEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFlags }) })
      );
    });

    it('should emit a FeatureFlagError when an error occurs', () => {
      const mepFeatureService = TestBed.inject(MepFeatureService);
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);
      const error = 'error!';
      jest.spyOn(mepFeatureService, 'getFeatureFlagsByGroup').mockReturnValue(cold('#', {}, { error: error }));

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroup({
          region: 'UK',
          applicationSpecificFeatureFlags: applicationSpecificFeatureFlags,
        }),
      });

      expect(featureFlagsEffects.loadFeatureFlagsByGroup$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: error }) })
      );
    });
  });

  describe('loadFeatureFlagsByGroups$', () => {
    it('should get feature flags for every group and combine them (flag is on if provided by at least one group) for application specific feature flags', () => {
      const regionResponse = ['TruEst_UKLicense'];
      const customerIdResponse = ['TruEst_UKLicense', 'SX_DEV_CreateBOM', 'TruEst_HVAC'];
      const expectedResponse = {
        TruEst_UKLicense: true,
        TruEst_HVAC: true,
      } as FeatureToggleData;
      const applicationFeatureFlags = ['TruEst_UKLicense', 'TruEst_HVAC'];
      const region = 'US';
      const customerId = 'test-customer-id';
      jest.spyOn(featureFlagsService, 'getFeatureFlagsByGroup').mockImplementation((group) => {
        if (group === region) {
          return of(regionResponse);
        }
        if (group === customerId) {
          return of(customerIdResponse);
        }
      });

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroups({
          groups: [region, customerId],
          applicationSpecificFeatureFlags: applicationFeatureFlags,
        }),
      });
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);

      expect(featureFlagsEffects.loadFeatureFlagsByGroups$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedResponse }) })
      );
    });

    it(`should get feature flags for every group and combine them (flag is on if provided by at least one group) for non application specific feature flags when
        application specific feature flags is null`, () => {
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

      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroups({
          groups: [region, customerId],
          applicationSpecificFeatureFlags: null,
        }),
      });
      const featureFlagsEffects = TestBed.inject(FeatureFlagsEffects);

      const expectedFlags = { ...initialFeatureData, CommonFlag: true, RegionFlag: true, CustomerFlag: true };

      expect(featureFlagsEffects.loadFeatureFlagsByGroups$).toBeObservable(
        hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: expectedFlags }) })
      );
    });
  });
});
