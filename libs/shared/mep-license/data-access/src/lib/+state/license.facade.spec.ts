import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { LicenseFacade } from './license.facade';
import {
  RequestInitialFeatureFlags,
  CheckoutLicense,
  ValidateLicense,
  RequestTrial,
  SameCustomerSelection,
  NewCustomerSelection,
} from './license.actions';
import { licenseQuery } from './license.selectors';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore } from '@ngrx/store/testing';

describe('LicenseFacade', () => {
  beforeEach(() => {
    const featureAPI = <any>{
      mepFeatureFlags$: of([
        'TruEst_UKLicense',
        'TruEst_SwissLicense',
        'TruEst_MCAA_Labor',
        'TruEst_Schedule_Items',
        'TruEst_TakeoffListMgmt',
        'TruEst_IndustrySetting',
        'TruEst_CompanySetting',
        'TruEst_NewTakeoff',
        'TruEst_ProjectAttachments',
        'TruEst_Dev_SetCountLength',
        'TruEst_Assemblies',
        'TruEst_NewApplicationNavigation',
        'TruEst_ContractManagement',
        'TruEst_ServerSideCalculations',
        'TruEst_LC_Settings',
        'TruEst_Dev_EditCustomItems',
        'TruEst_NewEstimates',
        'TruEst_Projects',
        'CX_Distributor_Management',
      ]),
    };

    TestBed.configureTestingModule({
      providers: [
        LicenseFacade,
        provideMockStore(),
        {
          provide: MepFeatureService,
          useFactory: () => featureAPI,
        },
      ],
    });
  });

  describe('isEUContent$', () => {
    it('should return isEUContent$ as true whether the current user has the UK License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('should return isEUContent$ as true whether the current user has the Swiss License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false, TruEst_SwissLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('should return isEUContent$ as false whether the current user has other than UK or Swiss License ', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false, TruEst_SwissLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([false]);
    });
  });

  describe('Feature Flags', () => {
    it('featureFlagData$ should return an observable of the feature flags for the current user', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of({ feature_flag: true });
        }
      });

      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureFlagData$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([{ feature_flag: true }]);
    });

    it('isCHLicenseFlag$ should return whether the current user has the TruEst_SwissLicense feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        }
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>(<unknown>{ TruEst_SwissLicense: true }));
        }
      });
      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isCHLicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        }
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>(<unknown>{ TruEst_MCAA_Labor: true }));
        }
      });
      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureMCAALabor$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureScheduleItems$ should return whether the current user has the TruEst_Schedule_Items feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        }
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>(<unknown>{ TruEst_Schedule_Items: true }));
        }
      });
      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureScheduleItems$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureFavoriteListMgmt$ should return whether the current user has the TruEst_TakeoffListMgmt feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>(<unknown>{ TruEst_TakeoffListMgmt: true }));
        }
      });
      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureFavoriteListMgmt$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('flagsLoaded$ should return true when a FeatureFlagSuccess action was dipatched', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Assemblies: true });
        }
        if (selector === licenseQuery.getFlagsLoaded) {
          return of(true);
        }
      });
      const facade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.flagsLoaded$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('isUkLicenseFlag$ should return whether the current user has the TruEst_UKLicense feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagsAcquired) {
          return of(true);
        }
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isUkLicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureNewTakeoff$ should return whether the current user has the TruEst_NewTakeoff feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_NewTakeoff: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureNewTakeoff$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureProjectAttachments$ should return whether the current user has the TruEst_ProjectAttachments feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_ProjectAttachments: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureProjectAttachments$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureWBS$ should return whether the current user has the TruEst_Dev_BaseWBS feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Dev_BaseWBS: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureWBS$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureProWBS$ should return whether the current user has the TruEst_Dev_ProWBS feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Dev_ProWBS: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureProWBS$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureAssemblies$ should return whether the current user has the TruEst_Assemblies feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Assemblies: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureAssemblies$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureContractManagement$ should return whether the current user has the TruEst_ContractManagement feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_ContractManagement: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureContractManagement$.subscribe((data) => emits.push(data));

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

    it('featureServerSideCalculations$ should return whether the current user has the TruEst_ServerSideCalculations feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_ServerSideCalculations: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureServerSideCalculations$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureTruEstLcSettings$ should return whether the current user has the TruEst_LC_Settings feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_LC_Settings: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureTruEstLcSettings$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureNewEstimates$ should return whether the current user has the TruEst_NewEstimates feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_NewEstimates: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureNewEstimates$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureProjects$ should return whether the current user has the TruEst_Projects feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_Projects: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureProjects$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureDistributorManagement$ should return whether the current user has the CX_Distributor_Management feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ CX_Distributor_Management: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDistributorManagement$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });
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

  it('featureEditCustomItems$ should return whether the current user has the TruEst_Dev_EditCustomItems feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Dev_EditCustomItems: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureEditCustomItems$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureCustomizeAssembly$ should return whether the current user has the TruEst_CustomizeAssembly feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_CustomizeAssembly: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureCustomizeAssembly$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureDuplicateRowAuditTrail$ should return whether the current user has the TruEst_DuplicateRowAuditTrail feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_DuplicateRowAuditTrail: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureDuplicateRowAuditTrail$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureProFixedWBS$ should return whether the current user has the TruEst_ProFixedWBS feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_ProFixedWBS: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureProFixedWBS$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });
});
