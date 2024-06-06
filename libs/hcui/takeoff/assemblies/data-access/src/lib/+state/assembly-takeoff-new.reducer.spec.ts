import { AssemblyType, CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import * as AssemblyAction from './assembly/assembly.actions';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';

//Test class to test the specific changes that are using the CT_AssemblyEnhancements feature flag
//After the enabling of the feature flag for all users this class will replace assembly-takeoff.reducer.spec.ts 
fdescribe('CT_AssemblyEnhancements - AssemblyTakeoffReducer ', () => {
  let state: AssemblyTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);

    //Enable the feature flag for every tests
    state.isCTAssemblyItemsEnhancementsEnabled = true;
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = assemblyTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    [AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly].forEach((testCaseAction) => {
      it('should set the catalog the current content being taken off originates from', () => {
        const contentCatalog = 'catalog';
        const result = assemblyTakeoffReducer(state, testCaseAction({ catalog: contentCatalog, itemId: '', assemblyName: '' }));

        expect(result.contentCatalog).toEqual(contentCatalog);
      });
    });
  });

  describe('assemblyLoaded', () => {
    it('should set assembly properties', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
            annotationGroupId: '123456',

          } as Assembly,
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.annotationGroupId).toEqual('123456');
    });

    it('should hydrate the assembly items with default values for totalQuantity, priceQuantity, laborQuantity', () => {
      const items = <any>[{}];

      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: { assemblyType: AssemblyType.LengthAndCount, items: items } as Assembly,
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.assemblyItems[0]).toEqual(
        jasmine.objectContaining({ totalQuantity: 0, priceQuantity: 1, laborQuantity: 1 })
      );
    });

    it('should account for possible NaN values in the assembly items priceQuantity or laborQuantity and default to 1', () => {
      const items = <any>[
        { priceQuantity: NaN, laborQuantity: 2 },
        { priceQuantity: 100, laborQuantity: NaN },
      ];

      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: { assemblyType: AssemblyType.LengthAndCount, items: items } as Assembly,
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.assemblyItems[0]).toEqual(
        jasmine.objectContaining({ totalQuantity: 0, priceQuantity: 1, laborQuantity: 2 })
      );
      expect(result.assemblyItems[1]).toEqual(
        jasmine.objectContaining({ totalQuantity: 0, priceQuantity: 100, laborQuantity: 1 })
      );
    });

    it('should fill the assembly items with values for totalQuantity and default totalQuantity to 0 otherwise', () => {
      const items = <any>[
        { totalQuantity: 42 },
        {},
      ];

      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: { assemblyType: AssemblyType.LengthAndCount, items: items } as Assembly,
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.assemblyItems[0]).toEqual(
        jasmine.objectContaining({ totalQuantity: 42 })
      );
      expect(result.assemblyItems[1]).toEqual(
        jasmine.objectContaining({ totalQuantity: 0 })
      );
    });

    [
      { frequency: 5, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 10, assemblyCount: 5, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 10},
      { frequency: 5, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 10, assemblyCount: 0, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 10, assemblyCount: NaN, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 10, assemblyCount: undefined, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 10, assemblyCount: null, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 10, assemblyCount: 5, assemblyLength: 5, startingTotalQuantity: 25, expectedResult: 10},
      { frequency: 5, measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 10, assemblyCount: 5, assemblyLength: 0, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 10, assemblyCount: 5, assemblyLength: NaN, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 10, assemblyCount: 5, assemblyLength: undefined, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 5, measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 10, assemblyCount: 5, assemblyLength: null, startingTotalQuantity: 25, expectedResult: 0},
      { frequency: 1, measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Absolute, quantity: 5, assemblyCount: 2, assemblyLength: 3, startingTotalQuantity: 5, expectedResult: 5},
    ].forEach((testCase) => {
      it(`should calulate the total quantity to ${testCase.expectedResult} if the calculationBase is ${testCase.calculationBase}`, () => {
        const items = <AssemblyItem[]>[
          { totalQuantity: testCase.startingTotalQuantity, measureType: testCase.measureType, calculationBase: testCase.calculationBase, quantity: testCase.quantity, frequency: testCase.frequency },
        ];

        const result = assemblyTakeoffReducer(
          state,
          AssemblyAction.assemblyLoaded({
            assembly: { assemblyType: AssemblyType.LengthAndCount, items: items, count: testCase.assemblyCount, length: testCase.assemblyLength } as Assembly,
          })
        );
        expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
        expect(result.assemblyItems[0]).toEqual(
          jasmine.objectContaining({ totalQuantity: testCase.expectedResult })
        );
      });
    });
  });

  describe('assemblyCountChanged', () => {
    it('should set assemblyItems with AssemblyType count totalQuantity field based on count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 2 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyCountChanged({ count: 8 }));
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 8, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 16, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 8, frequency: 2 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 0, frequency: 1 },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set the count when there are no items', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: undefined,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyCountChanged({ count: 8 }));
      expect(result.assemblyItems).toEqual([]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set assemblyItems with AssemblyType count totalQuantity to zero when count is ${testCase.assemblyCount}', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 8, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 16, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 3, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 4, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 4, frequency: 1 },
        ],
      };

      const expectation = [
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 3, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 4, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 4, frequency: 1 },
      ];

      const testCases = [ { assemblyCount: 0 }, { assemblyCount: undefined } ];
      testCases.forEach(testCase => {
        const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyCountChanged({ count: testCase.assemblyCount }));
        expect(result.assemblyItems).toEqual(expectation);
      });
    });
  });

  describe('assemblyLengthChanged', () => {
    it('should set assemblyItems with AssemblyType length totalQuantity field based on length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyLengthChanged({ length: 1.5 }));
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 4.5, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 3, frequency: 2 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 0, frequency: 1 },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set the length when there are no items', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: undefined,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyLengthChanged({ length: 1.5 }));
      expect(result.assemblyItems).toEqual([]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set assemblyItems with AssemblyType length totalQuantity to zero when count is ${testCase.assemblyLength}', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 1, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 2, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 4.5, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 3, frequency: 2 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 3, frequency: 1 },
        ],
      };

      let expectation = [
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, totalQuantity: 1, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 2, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 0, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, totalQuantity: 0, frequency: 2 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 3, frequency: 1 },
      ];

      const testCases = [ { assemblyLength: 0 }, { assemblyLength: undefined } ];
      testCases.forEach(testCase => {
        const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyLengthChanged({ length: testCase.assemblyLength }));
        expect(result.assemblyItems).toEqual(expectation);
      });
    });
  });

  describe('assemblyItemHowManyChanged', () => {
    it('should update matching assembly count items when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1', frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 8,
          frequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should update matching assembly length items when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1', frequency: 4 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          quantity: 8,
          itemId: '1',
          frequency: 4,
          totalQuantity: 4,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should update matching assembly with absolute items when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Absolute, quantity: 1, itemId: '1', frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Absolute,
          quantity: 8,
          itemId: '1',
          totalQuantity: 8,
          frequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should not set assembly item details if the itemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Count, quantity: 1, itemId: '1' }],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id2', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Count,
          quantity: 1,
          itemId: '1',
        },
      ]);
    });

    it('should update matching assembly length items when how many (count) grid column is changed but count and length are zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 0,
        assemblyLength: 0,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1', frequency: 4 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          quantity: 8,
          itemId: '1',
          frequency: 4,
          totalQuantity: 0,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should update matching assembly count items when how many (count) grid column is changed when count is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 0,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1', frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 0,
          frequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should change catalog from Assemblies to EstimateAssembly when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1', frequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 8,
          frequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });

  [SharedAssemblyTakeoffAction.takeoffAssembly, AssemblyAction.assemblySelected ].forEach(testAction => {
    describe(testAction.type, () => {
      it('should set isExistingAssembly to false', () => {
        const result = assemblyTakeoffReducer(state, testAction({ } as any));

        expect(result.isExistingAssembly).toBeFalse();
      })

      it('should set isRecommendedAssembly to false', () => {
        state.isRecommendedAssembly = true;
        const result = assemblyTakeoffReducer(state, testAction({ } as any));

        expect(result.isRecommendedAssembly).toBeFalse();
      })
    })
  });

  describe('assemblySelectedForEdit', () => {
    it('should set isExistingAssembly to true', () => {
      const result = assemblyTakeoffReducer(state, SharedAssemblyTakeoffAction.assemblySelectedForEdit({ } as any));

      expect(result.isExistingAssembly).toBeTrue();
    })

    it('should set isRecommendedAssembly to false', () => {
      state.isRecommendedAssembly = true;
      const result = assemblyTakeoffReducer(state, SharedAssemblyTakeoffAction.assemblySelectedForEdit({ } as any));

      expect(result.isRecommendedAssembly).toBeFalse();
    })
  })

  describe('takeoffRecommendedAssembly', () => {
    it('should set isRecommendedAssembly to true', () => {
      const result = assemblyTakeoffReducer(state, SharedAssemblyTakeoffAction.takeoffRecommendedAssembly({ } as any));

      expect(result.isRecommendedAssembly).toBeTrue();
    })

    it('should set isExistingAssembly to false', () => {
      state.isExistingAssembly = true;
      const result = assemblyTakeoffReducer(state, SharedAssemblyTakeoffAction.takeoffRecommendedAssembly({ } as any));

      expect(result.isExistingAssembly).toBeFalse();
    })
  })

  describe('assemblyItemHowOftenChanged', () => {
    it('should update matching assembly length items when how often (frequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', itemId: '1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, frequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          frequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0.4,
          frequencyManuallyChanged: true,
        },
      ]);
    });

    it('should update matching assembly count items when how often (frequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', itemId: '1', measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, frequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          itemId: '1',
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          frequency: 5,
          quantity: 1,
          totalQuantity: 0,
          frequencyManuallyChanged: true,
        },
      ]);
    });

    it('should not update matching assembly absolute items when how often (frequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ 
            assemblyItemId: 'id1',
            itemId: '1', 
            measureType: ItemMeasureType.Count, 
            calculationBase: CalculationBaseType.Absolute, 
            frequency: 1, 
            quantity: 1,
            totalQuantity: 0,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          itemId: '1',
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Absolute,
          frequency: 5,
          quantity: 1,
          totalQuantity: 0,
          frequencyManuallyChanged: true,
        },
      ]);
    });

    it('should not set assembly item details if the assemblyItemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id2', frequency: 5 })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          frequency: 1,
          itemId: '1',
          quantity: 1,
        },
      ]);
    });

    it('should update matching assembly length items when how often (frequency) grid column is changed and length is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 0,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', itemId: '1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, frequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          frequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0,
          frequencyManuallyChanged: true,
        },
      ]);
    });

    it('should change catalog from Assemblies to EstimateAssembly when how often (frequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', itemId: '1', measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, frequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          frequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0.4,
          frequencyManuallyChanged: true,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });

  describe('assemblyItemCalculationBaseChanged', () => {
    it('should set assemblyItems details when the calculation base is changed to count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
          frequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 5,
        },
      ]);
    });

    it('should set assemblyItems details when the calculation base is changed to length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Count, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
          frequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 2,
        },
      ]);
    });

    it('should set assemblyItems details when the calculation base is changed to absolute', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 5 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Absolute })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Absolute,
          frequency: 1,
          itemId: '1',
          quantity: 5,
          totalQuantity: 5,
        },
      ]);
    });

    it('should not set assembly item details if the itemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id2', calculationBase: CalculationBaseType.Count })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
          frequency: 1,
          itemId: '1',
          quantity: 1,
        },
      ]);
    });

    it('should set assemblyItems details when the calculation base is changed to count when count is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 0,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
          frequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0,
        },
      ]);
    });

    it('should update assemblyType to length if all assembly items are length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1234',
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            frequency: 1,
            itemId: '1234',
            totalQuantity: 1,
          },
          <AssemblyItem>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Length,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
            totalQuantity: 6,
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1234', calculationBase: CalculationBaseType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Length,
          quantity: 1,
          frequency: 1,
          itemId: '1234',
          totalQuantity: 2,
        },
        <AssemblyItem>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
          totalQuantity: 6,
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Length);
    });

    it('should update assemblyType to count if all assembly items are count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1234',
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            frequency: 1,
            itemId: '1234',
            totalQuantity: 2,
          },
          <AssemblyItem>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Count,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
            totalQuantity: 3,
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1234', calculationBase: CalculationBaseType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          frequency: 1,
          itemId: '1234',
          totalQuantity: 1,
        },
        <AssemblyItem>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Count,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
          totalQuantity: 3,
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Count);
    });

    it('should update assemblyType to length and count if assembly items contain both', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1234',
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            frequency: 1,
            itemId: '1234',
            totalQuantity: 1,
          },
          <AssemblyItem>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Count,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
            totalQuantity: 3,
          },
        ],
        assemblyType: AssemblyType.Count,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id9101112', calculationBase: CalculationBaseType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          frequency: 1,
          itemId: '1234',
          totalQuantity: 1,
        },
        <AssemblyItem>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
          totalQuantity: 6,
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should change catalog from Assemblies to EstimateAssembly when the calculation base is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Length, frequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: 'id1', calculationBase: CalculationBaseType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
          frequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 5,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });

  fdescribe('assemblyCustomItemAdded', () => {
    it('should default the frequency and quantity of the custom item being added', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 1,
        assemblyCount: 1,
        assemblyItems: [],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyCustomItemAdded({ item: { itemId: 'item-id'} as any})
      );

      expect(result.assemblyItems[0].frequency).toEqual(1);
      expect(result.assemblyItems[0].quantity).toEqual(1);

    });

    it('should add a custom item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a count item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyCustomItemAdded({
          item: <any>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
            measureType: ItemMeasureType.Count,
            quantity: 1,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });

    it('should add custom item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a length item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyCustomItemAdded({
          item: <any>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
            measureType: ItemMeasureType.Length,
            quantity: 1,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          quantity: 1,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 10,
        },
        <any>{ measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length, itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length, isEditing: true, expectedMeasureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length
      },
      { currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count, isEditing: true, expectedMeasureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count
      },
      {
        currentItemsMeasureType: ItemMeasureType.Length, itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length, isRecommended: true, expectedMeasureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length
      },
      { currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count, isRecommended: true, expectedMeasureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count
      },
    ].forEach((test) => {
      it(`should add a custom item and change the item's measure type from '${test.itemMeasureType}' to '${test.assemblyType}'
        so that it matches the assembly type when performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234', // Linked
          isExistingAssembly: test.isEditing,
          isRecommendedAssembly: test.isRecommended
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyCustomItemAdded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length, currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length, assemblyType: AssemblyType.LengthAndCount,
        isEditing: true, expectedMeasureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count
      },
      {
        currentItemsMeasureType: ItemMeasureType.Count, currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length, assemblyType: AssemblyType.LengthAndCount,
        isEditing: true, expectedMeasureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length
      },
      {
        currentItemsMeasureType: ItemMeasureType.Length, currentCalculationBase: CalculationBaseType.Length,
        itemMeasureType: ItemMeasureType.Count, assemblyType: AssemblyType.LengthAndCount,
        isRecommended: true, expectedMeasureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count
      },
      {
        currentItemsMeasureType: ItemMeasureType.Count, currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length, assemblyType: AssemblyType.LengthAndCount,
        isRecommended: true, expectedMeasureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep the measure type as is when the assembly type is 'length and count'
          and performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234', // Linked
          isExistingAssembly: test.isEditing,
          isRecommendedAssembly: test.isRecommended
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyCustomItemAdded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            }
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length,  itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length, expectedMeasureType: ItemMeasureType.Count,
        expectedAssemblyType: AssemblyType.LengthAndCount, calculationBase: CalculationBaseType.Count
      },
      { currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount, calculationBase: CalculationBaseType.Length
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep its measure type as is, if the assembly is in edit mode and the assembly is not linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '',
          isExistingAssembly: true,
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyCustomItemAdded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            }
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.expectedAssemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });
  });

  describe('assemblyItemDetailsLoaded', () => {
    it('should add an assembly item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a count item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false 
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <any>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
            measureType: ItemMeasureType.Count,
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });

    it(`should add an assembly item and update the assemblyType if added item changes the assembly list type and update
        the totalQuantity if a length item`, () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <any>{
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 6,
            unitPrice: 0,
            priceQuantity: 7,
            totalQuantity: 0,
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            quantity: 8,
            itemId: '161718',
          }
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          quantity: 8,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 6,
          unitPrice: 0,
          priceQuantity: 7,
          totalQuantity: 80,
        },
        <any>{ measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length, itemMeasureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Length, isEditing: true, expectedMeasureType: ItemMeasureType.Length
      },
      {
        currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Count, isEditing: true, expectedMeasureType: ItemMeasureType.Count
      },
      {
        currentItemsMeasureType: ItemMeasureType.Length, itemMeasureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Length, isRecommended: true, expectedMeasureType: ItemMeasureType.Length
      },
      {
        currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Count, isRecommended: true, expectedMeasureType: ItemMeasureType.Count
      },
    ].forEach((test) => {
      it(`should add an assembly item and change the items measure type from ${test.itemMeasureType} to ${test.assemblyType}
        and set the to match the assembly type when performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: test.isEditing,
          isRecommendedAssembly: test.isRecommended
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length,  itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.LengthAndCount, expectedMeasureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count
      },
      { currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.LengthAndCount, expectedMeasureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep the measure type as is, if the assembly type is length and count if in edit mode and the assembly is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: true
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsMeasureType: ItemMeasureType.Length,  itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length, expectedMeasureType: ItemMeasureType.Count,
        expectedAssemblyType: AssemblyType.LengthAndCount, calculationBase: CalculationBaseType.Count
      },
      { currentItemsMeasureType: ItemMeasureType.Count, itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount, calculationBase: CalculationBaseType.Length
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep its measure type as is, if the assembly is in edit mode and the assembly is not linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '',
          isExistingAssembly: true
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <any>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              measureType: test.itemMeasureType,
              quantity: 1,
              itemId: '161718',
            }
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            measureType: test.expectedMeasureType,
            calculationBase: test.calculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: test.currentItemsMeasureType, calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.expectedAssemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    it('should add an assembly item and set values to 1 if null or undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false //!!
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <any>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: null,
            unitPrice: 0,
            priceQuantity: null,
            totalQuantity: 0,
            measureType: ItemMeasureType.Count,
            quantity: null,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('assemblyItemDetailsLoaded', () => {
    it('should add an assembly item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a count item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1, itemId: '4' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false //!!
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <AssemblyItem>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '5',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: '5',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1, itemId: '4' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });

    it(`should add an assembly item and update the assemblyType if added item changes the assembly list type and update
        the totalQuantity if a length item`, () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1, itemId: '4' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <AssemblyItem>{
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 6,
            unitPrice: 0,
            priceQuantity: 7,
            totalQuantity: 0,
            calculationBase: CalculationBaseType.Length,
            quantity: 8,
            itemId: '161718',
          }
        })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Length,
          quantity: 8,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 6,
          unitPrice: 0,
          priceQuantity: 7,
          totalQuantity: 80,
        },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 1, itemId: '4' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it(`should add an absolute assembly item and keep the assemblyType and update the totalQuantity`, () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '2' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '3' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <AssemblyItem>{
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 6,
            unitPrice: 0,
            priceQuantity: 7,
            totalQuantity: 0,
            calculationBase: CalculationBaseType.Absolute,
            quantity: 11,
            itemId: '4',
          }
        })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Absolute,
          quantity: 11,
          itemId: '4',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 6,
          unitPrice: 0,
          priceQuantity: 7,
          totalQuantity: 11,
        },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '2' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '3' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Length);
    });

    [
      {
        currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Length, isEditing: true, expectedCalculationBase: CalculationBaseType.Length
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Count, isEditing: true, expectedCalculationBase: CalculationBaseType.Count
      },
      {
        currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Length, isRecommended: true, expectedCalculationBase: CalculationBaseType.Length
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Count, isRecommended: true, expectedCalculationBase: CalculationBaseType.Count
      },
      {
        currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Absolute,
        assemblyType: AssemblyType.Length, isEditing: true, expectedCalculationBase: CalculationBaseType.Length
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Absolute,
        assemblyType: AssemblyType.Count, isEditing: true, expectedCalculationBase: CalculationBaseType.Count
      },
    ].forEach((test) => {
      it(`should add an assembly item and change the items calculation base from ${test.itemCalculationBase} to ${test.assemblyType}
        to match the assembly type when performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: test.isEditing,
          isRecommendedAssembly: test.isRecommended
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <AssemblyItem>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.itemCalculationBase,
              quantity: 1,
              itemId: '4',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <AssemblyItem>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '4',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.LengthAndCount, expectedCalculationBase: CalculationBaseType.Count
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.LengthAndCount, expectedCalculationBase: CalculationBaseType.Length
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Absolute,
        assemblyType: AssemblyType.LengthAndCount, expectedCalculationBase: CalculationBaseType.Absolute
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Absolute,
        assemblyType: AssemblyType.LengthAndCount, expectedCalculationBase: CalculationBaseType.Absolute
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep the calculation base as is, if the assembly type is length and count if in edit mode and the assembly is linked`, () => {
        const alternativeCalculationBase = test.currentItemsCalculationBaseType === CalculationBaseType.Count ? CalculationBaseType.Length : CalculationBaseType.Count;

        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
            <AssemblyItem>{ calculationBase: alternativeCalculationBase, quantity: 4, frequency: 2, itemId: '4' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: true
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <AssemblyItem>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.itemCalculationBase,
              quantity: 1,
              itemId: '5',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <AssemblyItem>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '5',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
          <AssemblyItem>{ calculationBase: alternativeCalculationBase, quantity: 4, frequency: 2, itemId: '4' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentItemsCalculationBaseType: CalculationBaseType.Length, itemCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Length, expectedCalculationBase: CalculationBaseType.Count,
        expectedAssemblyType: AssemblyType.LengthAndCount
      },
      { currentItemsCalculationBaseType: CalculationBaseType.Count, itemCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Count, expectedCalculationBase: CalculationBaseType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep its calculation base as is, if the assembly is in edit mode and the assembly is not linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
            <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '',
          isExistingAssembly: true
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.assemblyItemDetailsLoaded({
            item: <AssemblyItem>{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.itemCalculationBase,
              quantity: 1,
              itemId: '4',
            }
          })
        );
        expect(result.assemblyItems).toEqual([
          <AssemblyItem>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '4',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0
          },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 1, itemId: '1' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 3, frequency: 1, itemId: '2' },
          <AssemblyItem>{ calculationBase: test.currentItemsCalculationBaseType, quantity: 4, frequency: 2, itemId: '3' },
        ]);
        expect(result.assemblyType).toEqual(test.expectedAssemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    it('should add an assembly item and set values to 1 if null or undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false //!!
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDetailsLoaded({
          item: <AssemblyItem>{
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: null,
            unitPrice: 0,
            priceQuantity: null,
            totalQuantity: 0,
            calculationBase: CalculationBaseType.Count,
            quantity: null,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: '161718',
          frequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('CoreTakeoffAction.descriptionUpdated', () => {
    it('should change catalog from Assemblies to EstimateAssembly when description is modified', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, itemId: '5678' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        CoreTakeoffAction.descriptionUpdated({ description: 'test' })
      );

      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });
});
