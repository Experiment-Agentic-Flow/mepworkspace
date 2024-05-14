import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import * as FeatureFlagsActions from './feature-flags.actions';
import { FeatureFlagsFacade } from './feature-flags.facade';
import { FeatureFlagsPartialState, FeatureFlagsState } from './feature-flags.reducer';
import { featureFlagsQuery } from './feature-flags.selectors';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('FeatureFlagsFacade', () => {
  let store: MockStore<FeatureFlagsPartialState>;

  beforeEach(() => {
    const initialState: FeatureFlagsState = {
      flagsLoaded: false,
      flagsByGroupLoaded: false,
      featureFlagsData: null,
      flagEMS4: false
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FeatureFlagsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<FeatureFlagsPartialState>;
  });

  [{ featureFlagData: { TruEst_UKLicense: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('isUkLicenseFlag$ should return TruEst_UKLicense FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.isUkLicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_Hvac_Dynamic_Forms: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureHvacDynamicForms$ should return TruEst_Hvac_Dynamic_Forms FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureHvacDynamicForms$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [true, false].forEach((value) => {
    it('isEmsV4$ should return flagEMS4 FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getEmsV4Flag) {
          return of(value);
        }
        return EMPTY;
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.isEmsV4$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [{ featureFlagData: { TruEst_MCAA_Labor: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureMCAALabor$ should return whether the current user has the TruEst_MCAA_Labor feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureMCAALabor$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { CX_Distributor_Management: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDistributorManagement$ should return whether the current user has the CX_Distributor_Management feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDistributorManagement$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { CX_Distributor_Management_UK: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDistributorManagementUK$ should return whether the current user has the CX_Distributor_Management_UK feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDistributorManagementUK$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_LMP: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureLMP$ should return whether the current user has the TruEst_LMP feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureLMP$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_DuplicateRowAuditTrail: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDuplicateRowAuditTrail$ should return whether the current user has the TruEst_DuplicateRowAuditTrail feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDuplicateRowAuditTrail$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_ProFixedWBS: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
  it('featureProFixedWBS$ should return whether the current user has the TruEst_ProFixedWBS feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === featureFlagsQuery.getFlagsData) {
        return of(testCase.featureFlagData);
      }
    });
    const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

    const emits = [];
    facade.featureProFixedWBS$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([testCase.expectedResult]);
  })
  });
  
  [{ featureFlagData: { TruEst_CX_Supplier_Pricing: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTruEstCXSupplierPricing$ should return whether the current user has the TruEst_CX_Supplier_Pricing feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureTruEstCXSupplierPricing$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_CX_Supplier_Pricing_UK: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTruEstCXSupplierPricingUK$ should return whether the current user has the TruEst_CX_Supplier_Pricing_UK feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureTruEstCXSupplierPricingUK$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_CX_Supplier_Pricing_NAMech: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTruEstCXSupplierPricingNAMech$ should return whether the current user has the TruEst_CX_Supplier_Pricing_NAMech feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureTruEstCXSupplierPricingNAMech$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_AutomaticFittings: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureAutomaticFittings$ should return whether the current user has the TruEst_AutomaticFittings feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureAutomaticFittings$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_CX_Procurement: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
  it('featureProcurement$ should return whether the current user has the TruEst_CX_Procurement feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === featureFlagsQuery.getFlagsData) {
        return of(testCase.featureFlagData);
      }
    });
    const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

    const emits = [];
    facade.featureProcurement$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([testCase.expectedResult]);
  })});

  [{ featureFlagData: { TruEst_LineItemAttachments: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureLineItemAttachments$ should return whether the current user has the TruEst_LineItemAttachments feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureLineItemAttachments$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_ImproveFavorites: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureImproveFavorites$ should return whether the current user has the TruEst_ImproveFavorites feature flag', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureImproveFavorites$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  });

  [{ featureFlagData: { TruEst_HVAC: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
  it('featureHvacIndustry$ should return whether the current user has the TruEst_HVAC feature flag', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === featureFlagsQuery.getFlagsData) {
        return of(testCase.featureFlagData);
      }
    });
    const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

    const emits = [];
    facade.featureHvacIndustry$.subscribe((data) => emits.push(data));

    expect(emits).toEqual([testCase.expectedResult]);
  })})

  describe('isEUContent$', () => {
    [{ featureFlagData: { TruEst_UKLicense: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
      it('should return isEUContent$ whether the current user has the UK License', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === featureFlagsQuery.getFlagsData) {
            return of(testCase.featureFlagData);
          }
        });
        const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

        const emits = [];
        facade.isEUContent$.subscribe((data) => emits.push(data));

        expect(emits).toEqual([testCase.expectedResult]);
      })
    });
  });

  describe('isNALicenseFlag$ ', () => {
    [{ featureFlagData: { TruEst_UKLicense: true } as FeatureToggleData, expectedResult: false }, { featureFlagData: {} as FeatureToggleData, expectedResult: true }].forEach((testCase) => {
      it('should return whether the current user does not have UK License', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === featureFlagsQuery.getFlagsData) {
            return of(testCase.featureFlagData);
          }
        });
        const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

        const emits = [];
        facade.isNALicenseFlag$.subscribe((data) => emits.push(data));

        expect(emits).toEqual([testCase.expectedResult]);
      })
    });
  });

  [{ featureFlagData: { TruEst_DEV_TopazDiscoveryNAMech: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDevTopazDiscoveryNAMech$ should return TruEst_DEV_TopazDiscoveryNAMech FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDevTopazDiscoveryNAMech$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_2DTakeoffCanvasSeparateWindow: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureSplitPrimaryDrawing$ should return TruEst_DEV_2DTakeoffCanvasSeparateWindow FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureSplitPrimaryDrawing$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_FavouritesNewUX: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDevFavouritesNewUX$ should return TruEst_DEV_FavouritesNewUX FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDevFavouritesNewUX$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_ItemLibraryNew: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureItemLibraryNew$ should return TruEst_ItemLibraryNew FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureItemLibraryNew$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_TopazPriceUpdate_Mock: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTruEstDevTopazPriceUpdateMock$ should return TruEst_DEV_TopazPriceUpdate_Mock FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureTruEstDevTopazPriceUpdateMock$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { CX_Distributor_Management_NAMech: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDistributorManagementNAMech$ should return CX_Distributor_Management_NAMech FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureDistributorManagementNAMech$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_NewCompanyWBSPage: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureNewCompanyWBSPage$ should return TruEst_DEV_NewCompanyWBSPage FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureNewCompanyWBSPage$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_RecommendedProducts: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDevRecommendedTakeoff$ should return TruEst_DEV_RecommendedProducts FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureDevRecommendedTakeoff$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_TopazExtendedAttributes: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTopazExtendedAttributes$ should return TruEst_DEV_TopazExtendedAttributes FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureTopazExtendedAttributes$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_EstimateLevelWBS: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureEstimateLevelWBS$ should return TruEst_DEV_EstimateLevelWBS FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureEstimateLevelWBS$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_MigrateLegacyItems: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureMigrateLegacyItems$ should return TruEst_DEV_MigrateLegacyItems FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureMigrateLegacyItems$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_Calculations_State_Machine: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureCalculationsStateMachine$ should return TruEst_Calculations_State_Machine FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureCalculationsStateMachine$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_SaveEditedAssembly: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureCalculationsStateMachine$ should return TruEst_DEV_SaveEditedAssembly FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureDevSaveEditedAssembly$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_EditAssemblyAfterTO: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureCalculationsStateMachine$ should return TruEst_DEV_EditAssemblyAfterTO FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureDevEditAssemblyAfterTO$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_NECALabor: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureCalculationsStateMachine$ should return TruEst_DEV_NECALabor FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureNECALabor$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });
});
