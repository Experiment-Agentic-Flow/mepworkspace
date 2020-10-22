import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Store } from '@ngrx/store';

import { LicenseFacade } from './license.facade';

import {
  RequestInitialFeatureFlags,
  LoadLicense,
  LoadSingleLicense,
  LicenseSelected,
  CheckoutLicense,
  ValidateLicense,
  RequestTrial,
  SameCustomerSelection,
  NewCustomerSelection
} from './license.actions';
import { licenseQuery } from './license.selectors';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData, Customer } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore } from '@ngrx/store/testing';

describe('LicenseFacade', () => {
  beforeEach(() => {
    const featureAPI = <any>{
      mepFeatureFlags$: of([
        'TruEst_UKLicense',
        'TruEst_SwissLicense',
        'TruEst_MCAA_Labor',
        'TruEst_Schedule_Items',
        'TRUEST_ITEMMANAGER',
        'TruEst_TakeoffListMgmt',
        'TruEst_Application_Settings',
        'TruEst_Dev_ShowSwissRegion',
        'TruEst_ContentSearch',
        'TruEst_IndustrySetting',
        'TruEst_Contacts',
        'TruEst_CompanySetting',
        'TruEst_NewTakeoff',
        'TruEst_Terms',
        'TruEst_Dev_SetCountLength'
      ])
    };

    TestBed.configureTestingModule({
      providers: [
        LicenseFacade,
        provideMockStore(),
        {
          provide: MepFeatureService,
          useFactory: () => featureAPI
        }
      ]
    });
  });

  it('featureFlagData$ should return an observable of the feature flags for the current user', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of({ feature_flag: true });
      }
    });

    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureFlagData$.subscribe(data => emits.push(data));

    expect(emits).toEqual([{ feature_flag: true }]);
  });

  it('isCHLicenseFlag$ should return whether the current user has the TruEst_SwissLicense feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_SwissLicense: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.isCHLicenseFlag$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('showSwissRegion$ should return whether the current user has the TruEst_Dev_ShowSwissRegion feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_Dev_ShowSwissRegion: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.showSwissRegion$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_MCAA_Labor: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureMCAALabor$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureScheduleItems$ should return whether the current user has the TruEst_Schedule_Items feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_Schedule_Items: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureScheduleItems$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureItemManager$ should return whether the current user has the TRUEST_ITEMMANAGER feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TRUEST_ITEMMANAGER: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureItemManager$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTakeoffListMgmt$ should return whether the current user has the TruEst_TakeoffListMgmt feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_TakeoffListMgmt: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTakeoffListMgmt$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureContacts$ should return whether the current user has the TruEst_Contacts feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_Contacts: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureContacts$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureFlagContentSearch$ should return whether the current user has the TruEst_ContentSearch feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_ContentSearch: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureFlagContentSearch$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureAppSettings$ should return true when current user has the TruEst_Application_Settings feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Application_Settings: true });
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureAppSettings$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('flagsLoaded$ should return true when a FeatureFlagSuccess action was dipatched', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Application_Settings: true });
      }
      if (selector === licenseQuery.getFlagsLoaded) {
        return of(true);
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.flagsLoaded$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('isUkLicenseFlag$ should return whether the current user has the TruEst_UKLicense feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_UKLicense: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.isUkLicenseFlag$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  describe('isEUContent$', () => {
    it('should return isEUContent$ as true whether the current user has the UK License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
  
      const emits = [];
      facade.isEUContent$.subscribe(data => emits.push(data));
  
      expect(emits).toEqual([true]);
    });
  
    it('should return isEUContent$ as true whether the current user has the Swiss License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false, TruEst_SwissLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
  
      const emits = [];
      facade.isEUContent$.subscribe(data => emits.push(data));
  
      expect(emits).toEqual([true]);
    });

    it('should return isEUContent$ as false whether the current user has other than UK or Swiss License ', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false, TruEst_SwissLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
  
      const emits = [];
      facade.isEUContent$.subscribe(data => emits.push(data));
  
      expect(emits).toEqual([false]);
    });
  });

  it('featureNewTakeoff$ should return whether the current user has the TruEst_NewTakeoff feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_NewTakeoff: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureNewTakeoff$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTerms$ should return whether the current user has the TruEst_Terms feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === licenseQuery.featureFlagsAcquired) {
        return of(true);
      }
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Terms: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTerms$.subscribe(data => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('fetchInitialFeatureFlags() should dispatch a RequestInitialFeatureFlags action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.fetchInitialFeatureFlags();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(RequestInitialFeatureFlags));
  });

  it('loadAll() should dispatch a LoadLicense action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadAll();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadLicense));
  });

  it('loadSingle() should dispatch a LoadSingleLicense action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadSingle('customerId', 'sku');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadSingleLicense));
  });

  it('selectLicense() should dispatch a LicenseSelected action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.selectLicense('license');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LicenseSelected));
  });

  it('checkout() should dispatch a CheckoutLicense action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.checkout('sku');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(CheckoutLicense));
  });

  it('validate() should dispatch a ValidateLicense action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.validate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(ValidateLicense));
  });

  it('requestTrial() should dispatch a RequestTrial action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.requestTrial();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(RequestTrial));
  });

  it('sameCustomerSelection() should dispatch a SameCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.sameCustomerSelection();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SameCustomerSelection));
  });

  it('newCustomerSelection() should dispatch a NewCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    facade.newCustomerSelection(<any>{ accountId: '1' });

    expect(store.dispatch).toHaveBeenCalledWith(new NewCustomerSelection(<any>{ accountId: '1' }));
  });

  describe('getFeatureFlag', () =>{
    it('should return hideSystem$ status if you request for "TruEst_Hide_Systems" feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Hide_Systems: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
  
      const emits = [];
      facade.getFeatureFlag('TruEst_Hide_Systems').subscribe(result => emits.push(result))
  
      expect(emits).toEqual([true]);
    });
  })
});
