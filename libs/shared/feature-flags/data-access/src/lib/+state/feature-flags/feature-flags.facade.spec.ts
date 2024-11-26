import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';


import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsFacade } from './feature-flags.facade';
import { FeatureFlagsPartialState, FeatureFlagsState } from './feature-flags.reducer';
import { featureFlagsQuery } from './feature-flags.selectors';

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
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_LMP: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureLMP$ should return whether the current user has the TruEst_LMP feature flag', () => {

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_AutomaticFittings: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureAutomaticFittings$ should return whether the current user has the TruEst_AutomaticFittings feature flag', () => {

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_LineItemAttachments: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureLineItemAttachments$ should return whether the current user has the TruEst_LineItemAttachments feature flag', () => {

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

      jest.spyOn(store, 'select').mockImplementation((selector) => {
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
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);

      const emits = [];
      facade.featureHvacIndustry$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    })
  })

  describe('isEUContent$', () => {
    [{ featureFlagData: { TruEst_UKLicense: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
      it('should return isEUContent$ whether the current user has the UK License', () => {
        jest.spyOn(store, 'select').mockImplementation((selector) => {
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
        jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_DEV_TopazPriceUpdate_Mock: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTruEstDevTopazPriceUpdateMock$ should return TruEst_DEV_TopazPriceUpdate_Mock FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_DEV_RecommendedProducts: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDevRecommendedTakeoff$ should return TruEst_DEV_RecommendedProducts FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_DEV_MigrateLegacyItems: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureMigrateLegacyItems$ should return TruEst_DEV_MigrateLegacyItems FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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
      jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  [{ featureFlagData: { TruEst_LC_BatchDrawingVersioning: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureBatchDrawingVersioning$ should return TruEst_LC_BatchDrawingVersioning FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureBatchDrawingVersioning$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_TopazUserPricing: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureTopazUserPricing$ should return TruEst_DEV_TopazUserPricing FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureTopazUserPricing$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_DEV_Typicals: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureDevTypicals$ should return TruEst_DEV_Typicals FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureDevTypicals$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [
    { featureFlagData: { TruEst_DEV_TypicalsGraphicalTakeoff: true } as FeatureToggleData, expectedResult: true },
    { featureFlagData: {} as FeatureToggleData, expectedResult: false },
  ].forEach((testCase) => {
    it('featureDevTypicalsGraphicalTakeoff$ should return TruEst_DEV_TypicalsGraphicalTakeoff FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
       if (selector === featureFlagsQuery.getFlagsData) {
         return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureDevTypicalsGraphicalTakeoff$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

  [{ featureFlagData: { TruEst_MultipleDuplicateAuditTrail: true } as FeatureToggleData, expectedResult: true }, { featureFlagData: {} as FeatureToggleData, expectedResult: false }].forEach((testCase) => {
    it('featureMultipleDuplicateAuditTrail$ should return TruEst_MultipleDuplicateAuditTrail FF value', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === featureFlagsQuery.getFlagsData) {
          return of(testCase.featureFlagData);
        }
      });
      const facade: FeatureFlagsFacade = TestBed.inject(FeatureFlagsFacade);
      const emits = [];
      facade.featureMultipleDuplicateAuditTrail$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([testCase.expectedResult]);
    });
  });

});
