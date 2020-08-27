import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { LicenseFacade } from './license.facade';
import { License } from '@hcworkspace/meplicense';
import { RequestInitialFeatureFlags, SameCustomerSelection, NewCustomerSelection, FeatureFlagError } from './license.actions';
import { LicenseState, LicensePartialState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

describe('LicenseFacade', () => {
  let createLicense;
  let store: MockStore<LicensePartialState>;
  const initialState: LicenseState = {
    loaded: false,
    single: null,
    license: null,
    customerClaimAcquired: false,
    licenseValid: false,
    validationComplete: false,
    trialRequestSucceeded: false,
    trialExpired: false,
    flagsLoaded: false,
    flagsByGroupLoaded: false,
    featureData: null
  };

  beforeEach(() => {
    createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
      licenseId: id,
      userId: uid,
      email: email,
      customerId: cid,
      sku: sku
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LicenseFacade,
        provideMockStore({
          initialState
        })
      ]
    });
  });

  it('featureFlagData$ should return an observable of the feature flags for the current user', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of({ feature_flag: true });
      }
    });

    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureFlagData$.subscribe(data => emits.push(data));

    expect(emits).toEqual([{ feature_flag: true }]);
  });

  it('isCHLicenseFlag$ should return whether the current user has the TruEst_SwissLicense feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_SwissLicense: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.isCHLicenseFlag$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('showSwissRegion$ should return whether the current user has the TruEst_Dev_ShowSwissRegion feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_Dev_ShowSwissRegion: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.showSwissRegion$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureIndustrySetting$ should return whether the current user has the TruEst_IndustrySetting feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_IndustrySetting: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureIndustrySetting$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_MCAA_Labor: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureMCAALabor$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureScheduleItems$ should return whether the current user has the TruEst_Schedule_Items feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_Schedule_Items: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureScheduleItems$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureFlagContentSearch$ should return whether the current user has the TruEst_ContentSearch feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_ContentSearch: true }));
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureFlagContentSearch$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureAppSettings$ should return true when current user has the TruEst_Application_Settings feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Application_Settings: true });
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureAppSettings$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('flagsLoaded$ should return true when a FeatureFlagSuccess action was dipatched', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Application_Settings: true });
      }
      if (selector === licenseQuery.getFlagsLoaded) {
        return of(true);
      }
    });
    const facade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.flagsLoaded$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('allLicense$ should return empty list with loaded == true', () => {
    store = TestBed.get(Store);
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<any>{});
      }
      if (selector === licenseQuery.getLoaded) {
        return of(true);
      }
      if (selector === licenseQuery.getAllLicense) {
        return of();
      }
    });

    const facade = TestBed.get(LicenseFacade);
    const emits = [];
    facade.allLicense$.subscribe(data => emits.push(data));

    expect(emits).toEqual([]);
  });

  it('allLicense$ should return the loaded list with loaded == true', () => {
    store = TestBed.get(Store);
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<any>{});
      }
      if (selector === licenseQuery.getLoaded) {
        return of(true);
      }
      if (selector === licenseQuery.getAllLicense) {
        return of(<any>{});
      }
    });

    const facade = TestBed.get(LicenseFacade);
    const emits = [];
    facade.allLicense$.subscribe(data => emits.push(data));

    expect(emits).toEqual([<any>{}]);
  });

  it('isUkLicenseFlag$ should return whether the current user has the TruEst_UKLicense feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_UKLicense: true });
      }
    });
    const facade: LicenseFacade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.isUkLicenseFlag$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('isEUContent$ should return whether the current user has the TruEst_UKLicense or TruEst_SwissLicense feature flags', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });
      }
    });
    const facade: LicenseFacade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.isEUContent$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('fetchInitialFeatureFlags() should dispatch a RequestInitialFeatureFlags action', () => {
    const facade = TestBed.get(LicenseFacade);
    store = TestBed.get(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.fetchInitialFeatureFlags();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(RequestInitialFeatureFlags));
  });

  it('featureNewTakeoff$ should return whether the current user has the TruEst_NewTakeoff feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_NewTakeoff: true });
      }
    });
    const facade: LicenseFacade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureNewTakeoff$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('sameCustomerSelection() should dispatch SameCustomerSelection action', () => {
    store = TestBed.get(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = TestBed.get(LicenseFacade);
    facade.sameCustomerSelection();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SameCustomerSelection));
  });

  it('newCustomerSelection() should dispatch NewCustomerSelection action', () => {
    store = TestBed.get(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = TestBed.get(LicenseFacade);
    facade.newCustomerSelection(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(NewCustomerSelection));
  });

  it('featureTerms$ should return whether the current user has the TruEst_Terms feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Terms: true });
      }
    });
    const facade: LicenseFacade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureTerms$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureCountLength$ should return whether the current user has the TruEst_Dev_SetCountLength feature flag', () => {
    const mockStore = TestBed.get(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Dev_SetCountLength: true });
      }
    });
    const facade: LicenseFacade = TestBed.get(LicenseFacade);

    const emits = [];
    facade.featureCountLength$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureFlagError() should dispatch FeatureFlagError action', () => {
    store = TestBed.get(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade: LicenseFacade = TestBed.get(LicenseFacade);
    facade.featureFlagError();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(FeatureFlagError));
  });
});
