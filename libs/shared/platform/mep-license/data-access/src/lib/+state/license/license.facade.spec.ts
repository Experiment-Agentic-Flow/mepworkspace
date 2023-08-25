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
    it('featureTopazDiscoveryUK$ should return TruEst_TopazDiscoveryUK FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_TopazDiscoveryUK: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureTopazDiscoveryUK$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureAutoRenameDrawing$ should return TruEst_LC_DEV_RecogniseDrawingNameOCR FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_LC_DEV_RecogniseDrawingNameOCR: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevAutoRenameDrawing$.subscribe((data) => emits.push(data));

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

  it('isCHLicenseFlag$ should return whether the current user has the TruEst_SwissLicense feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>(<unknown>{ TruEst_MCAA_Labor: true }));
      }
    });
    const facade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureMCAALabor$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureContractManagement$ should return whether the current user has the TruEst_ContractManagement feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_ContractManagement: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureContractManagement$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  it('featureServerSideCalculations$ should return whether the current user has the TruEst_ServerSideCalculations feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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

  it('featureCraftTableAssembly$ should return whether the current user has the TruEst_CraftTableAssemblyTakeoff feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_ServerlessConversion: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureServerlessConversion$.subscribe((data) => emits.push(data));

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

  it('featureImproveFavorites$ should return whether the current user has the TruEst_ImproveFavorites feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_OverlaySettings: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureOverlaySettings$.subscribe((data) => emits.push(data));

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

  it('featureDevNodeSolver$ should return whether the current user has the TruEst_Dev_NodeSolver feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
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
      if (selector === licenseQuery.getFlagsData) {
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
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_Breadcrumbs: testcase });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevBreadcrumbs$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testcase]);
    });
  });

  describe('isEUContent$', () => {
    it('should return isEUContent$ as true whether the current user has the UK License', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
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
        if (selector === licenseQuery.getFlagsData) {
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
        if (selector === licenseQuery.getFlagsData) {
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
        if (selector === licenseQuery.getFlagsData) {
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
          if (selector === licenseQuery.getFlagsData) {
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

  it('featureDevRefactorTakeoff$ should return whether the current user has the TruEst_DEV_RefactorTakeoff feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === licenseQuery.getFlagsData) {
        return of(<FeatureToggleData>{ TruEst_DEV_RefactorTakeoff: true });
      }
    });
    const facade: LicenseFacade = TestBed.inject(LicenseFacade);

    const emits = [];
    facade.featureDevRefactorTakeoff$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([true]);
  });

  [true, false].forEach((value) => {
    it('featureLinkUnlinkAnnotation$ should return TruEst_LinkUnlinkAnnotation FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_LinkUnlinkAnnotation: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureLinkUnlinkAnnotation$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDeleteTakeoffSaga$ should return TruEst_Dev_DeleteTakeoff_Saga FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_Dev_DeleteTakeoff_Saga: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDeleteTakeoffSaga$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevRefactorCustomTakeoff$ should return TruEst_DEV_RefactorCustomTakeoff FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_RefactorCustomTakeoff: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevRefactorCustomTakeoff$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevWorkbenchDrilldowns$ should return TruEst_DEV_WorkbenchDrilldowns FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_WorkbenchDrilldowns: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevWorkbenchDrilldowns$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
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
    it('featureDevAutomaticFittingsPreview$ should return TruEst_DEV_AutomaticFittingsPreview FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_AutomaticFittingsPreview: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevAutomaticFittingsPreview$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureDevAlternates$ should return TruEst_DEV_Alternates FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_DEV_Alternates: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureDevAlternates$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });
});
