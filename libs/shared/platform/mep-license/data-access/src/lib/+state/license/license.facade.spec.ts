import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import * as LicenseActions from './license.actions';
import { LicenseFacade } from './license.facade';
import { LicensePartialState, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('LicenseFacade', () => {
  let store: MockStore<LicensePartialState>;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    const initialState: LicenseState = {
      loaded: true,
      error: ERROR_MSG,
      license: null,
      licenseId: '',
      flagsLoaded: false,
      flagsByGroupLoaded: false,
      featureFlagsData: null,
      flagEMS4: false,
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LicenseFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<LicensePartialState>;
  });

  it('loaded$ should return true if licenses are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getLicenseLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LicenseFacade(store);
    expect(facade.loaded$).toBeDefined();

    const emits = [];
    facade.loaded$.subscribe((loadStatus) => {
      emits.push(loadStatus);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  [true, false].forEach((value) => {
    it('isUkLicenseFlag$ should return TruEst_UKLicense FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isUkLicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureHvacDynamicForms$ should return TruEst_Hvac_Dynamic_Forms FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_Hvac_Dynamic_Forms: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureHvacDynamicForms$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  it('newCustomerSelection() should dispatch a newCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    facade.newCustomerSelection(customer);

    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.newCustomerSelection({ customer: customer }));
  });

  it('sameCustomerSelection() should dispatch a sameCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    facade.sameCustomerSelection();
    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.sameCustomerSelection());
  });

  [true, false].forEach((value) => {
    it('isEmsV4$ should return flagEMS4 FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getEmsV4Flag) {
          return of(value);
        }
        return EMPTY;
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEmsV4$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_MCAA_Labor: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureMCAALabor$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureDistributorManagement$ should return whether the current user has the CX_Distributor_Management feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_LMP: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureLMP$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureDuplicateRowAuditTrail$ should return whether the current user has the TruEst_DuplicateRowAuditTrail feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_CX_Supplier_Pricing_UK: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTruEstCXSupplierPricingUK$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureTruEstCXSupplierPricingNAMech$ should return whether the current user has the TruEst_CX_Supplier_Pricing_NAMech feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_CX_Supplier_Pricing_NAMech: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureTruEstCXSupplierPricingNAMech$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureAutomaticFittings$ should return whether the current user has the TruEst_AutomaticFittings feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_CX_Procurement: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureProcurement$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureLineItemAttachments$ should return whether the current user has the TruEst_LineItemAttachments feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_LineItemAttachments: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureLineItemAttachments$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureImproveFavorites$ should return whether the current user has the TruEst_ImproveFavorites feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_ImproveFavorites: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureImproveFavorites$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureHvacIndustry$ should return whether the current user has the TruEst_HVAC feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_HVAC: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureHvacIndustry$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  describe('isEUContent$', () => {
    it('should return isEUContent$ as true whether the current user has the UK License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('should return isEUContent$ as false whether the current user has other than UK', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEUContent$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([false]);
    });
  });

  describe('isNALicenseFlag$ ', () => {
    it('should return true if not a uk license', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: false });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isNALicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([true]);
    });

    it('should return false if a uk license', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: true });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isNALicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([false]);
    });

  });

  [true, false].forEach((value) => {
    it('featureDevTopazDiscoveryNAMech$ should return TruEst_DEV_TopazDiscoveryNAMech FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_TopazDiscoveryNAMech: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevTopazDiscoveryNAMech$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureSplitPrimaryDrawing$ should return TruEst_DEV_2DTakeoffCanvasSeparateWindow FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_2DTakeoffCanvasSeparateWindow: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureSplitPrimaryDrawing$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevFavouritesNewUX$ should return TruEst_DEV_FavouritesNewUX FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_FavouritesNewUX: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevFavouritesNewUX$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureItemLibraryNew$ should return TruEst_ItemLibraryNew FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_ItemLibraryNew: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureItemLibraryNew$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureTruEstDevTopazPriceUpdateMock$ should return TruEst_DEV_TopazPriceUpdate_Mock FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_TopazPriceUpdate_Mock: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureTruEstDevTopazPriceUpdateMock$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDistributorManagementNAMech$ should return CX_Distributor_Management_NAMech FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ CX_Distributor_Management_NAMech: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDistributorManagementNAMech$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureNewCompanyWBSPage$ should return TruEst_DEV_NewCompanyWBSPage FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_NewCompanyWBSPage: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureNewCompanyWBSPage$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevRecommendedTakeoff$ should return TruEst_DEV_RecommendedProducts FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_RecommendedProducts: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureDevRecommendedTakeoff$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevTrimbleCreatorReplacement$ should return CT_TrimbleCreatorReplacement FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ CT_TrimbleCreatorReplacement: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureDevTrimbleCreatorReplacement$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureTopazExtendedAttributes$ should return TruEst_DEV_TopazExtendedAttributes FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_TopazExtendedAttributes: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureTopazExtendedAttributes$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureEstimateLevelWBS$ should return TruEst_DEV_EstimateLevelWBS FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_EstimateLevelWBS: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureEstimateLevelWBS$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureMigrateLegacyItems$ should return TruEst_DEV_MigrateLegacyItems FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_MigrateLegacyItems: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureMigrateLegacyItems$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureCalculationsStateMachine$ should return TruEst_Calculations_State_Machine FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_Calculations_State_Machine: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);
      const emits = [];
      facade.featureCalculationsStateMachine$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });
});
