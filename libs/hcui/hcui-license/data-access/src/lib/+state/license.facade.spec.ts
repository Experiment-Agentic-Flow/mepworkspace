import { TestBed } from '@angular/core/testing';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import {
  CheckoutLicense,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
  RequestTrial,
  SameCustomerSelection,
  ValidateLicense,
} from './license.actions';
import { LicenseFacade } from './license.facade';
import { licenseQuery } from './license.selectors';


describe('LicenseFacade', () => {
  beforeEach(() => {
    const featureAPI = <any>{
      mepFeatureFlags$: of([
        'TruEst_UKLicense',
        'TruEst_TopazDiscoveryUK',
        'TruEst_SwissLicense',
        'TruEst_MCAA_Labor',
        'TruEst_IndustrySetting',
        'TruEst_CompanySetting',
        'TruEst_Dev_SetCountLength',
        'TruEst_ContractManagement',
        'TruEst_ServerSideCalculations',
        'CX_Distributor_Management',
        'TruEst_TopazDiscovery',
        'TruEst_LMP',
        'TruEst_CX_Procurement',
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

  describe('isNALicenseFlag$ ', () => {
    it('should return true if not a uk license and not a swiss license', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false, TruEst_SwissLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isNALicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    [
      { isSwissLicense: true, isUKLicense: false },
      { isSwissLicense: false, isUKLicense: true },
      { isSwissLicense: true, isUKLicense: true },
    ].forEach((value) =>
      it(`should return false when UKLicense is ${value.isUKLicense} and SwissLicense is ${value.isSwissLicense}`, () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === licenseQuery.featureFlagData) {
            return of(<FeatureToggleData>{
              TruEst_UKLicense: value.isUKLicense,
              TruEst_SwissLicense: value.isSwissLicense,
            });
          }
        });
        const facade: LicenseFacade = TestBed.inject(LicenseFacade);

        const emits = [];
        facade.isNALicenseFlag$.subscribe((data) => emits.push(data));

        expect(emits).toEqual([false]);
      })
    );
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

    it('flagsLoaded$ should return true when a FeatureFlagSuccess action was dipatched', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true });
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

    it('featureDistributorManagementUK$ should return whether the current user has the CX_Distributor_Management_UK feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ CX_Distributor_Management_UK: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDistributorManagementUK$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('featureLMP$ should return whether the current user has the TruEst_LMP feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_LMP: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureLMP$.subscribe((data) => emits.push(data));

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

  it('featureTruEstCXSupplierPricing$ should return whether the current user has the TruEst_CX_Supplier_Pricing feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_CX_Supplier_Pricing: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTruEstCXSupplierPricing$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTruEstCXSupplierPricingUK$ should return whether the current user has the TruEst_CX_Supplier_Pricing_UK feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_CX_Supplier_Pricing_UK: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTruEstCXSupplierPricingUK$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTopazDiscovery$ should return whether the current user has the TruEst_TopazDiscovery feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_TopazDiscovery: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTopazDiscovery$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTopazDiscoveryUK$ should return whether the current user has the TruEst_TopazDiscoveryUK feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_TopazDiscoveryUK: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTopazDiscoveryUK$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureAutomaticFittings$ should return whether the current user has the TruEst_AutomaticFittings feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_AutomaticFittings: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureAutomaticFittings$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureProcurement$ should return whether the current user has the TruEst_CX_Procurement feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_CX_Procurement: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureProcurement$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });


  it('featureAddTakeoffSaga$ should return whether the current user has the TruEst_Dev_AddTakeoff_Saga feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Dev_AddTakeoff_Saga: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureDevAddTakeoffSaga$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureCraftTableAssembly$ should return whether the current user has the TruEst_CraftTableAssemblyTakeoff feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_CraftTableAssemblyTakeoff: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureCraftTableAssembly$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureLineItemAttachments$ should return whether the current user has the TruEst_LineItemAttachments feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_LineItemAttachments: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureLineItemAttachments$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureServerlessConversion$ should return whether the current user has the TruEst_ServerlessConversion feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_ServerlessConversion: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureServerlessConversion$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('hideSystems$ should return whether the current user has the TruEst_Hide_Systems feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_Hide_Systems: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.hideSystems$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureImproveFavorites$ should return whether the current user has the TruEst_ImproveFavorites feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_ImproveFavorites: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureImproveFavorites$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureImproveIndustrySelection$ should return whether the current user has the TruEst_ImproveIndustrySelection feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_ImproveIndustrySelection: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureImproveIndustrySelection$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureHvacIndustry$ should return whether the current user has the TruEst_HVAC feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_HVAC: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureHvacIndustry$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureDevNodeSolver$ should return whether the current user has the TruEst_Dev_NodeSolver feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_DEV_NodeSolver: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureDevNodeSolver$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureMeasurementSummary$ should return whether the current user has the TruEst_LC_MeasurementSummary feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.featureFlagData) {
        return of(<FeatureToggleData>{ TruEst_LC_MeasurementSummary: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureMeasurementSummary$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  [true, false].forEach((testcase) => {
    it('featureDevBreadcrumbs$ should return whether the current user has the TruEst_DEV_Breadcrumbs feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.featureFlagData) {
          return of(<FeatureToggleData>{ TruEst_DEV_Breadcrumbs: testcase });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevBreadcrumbs$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testcase]);
    });
  });
});
