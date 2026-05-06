import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import * as AssemblyAction from './assembly/assembly.actions';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';

describe('AssemblyTakeoffReducer ', () => {
  let state: AssemblyTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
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
        const result = assemblyTakeoffReducer(
          state,
          testCaseAction({
            catalog: contentCatalog,
            itemId: '',
            assemblyName: '',
            assemblyCategory: AssemblyCategory.Assembly,
          })
        );

        expect(result.contentCatalog).toEqual(contentCatalog);
      });

      it('should reset specialized items when content is selected', () => {
        const populatedState = {
          ...state,
          specializedItems: [{ id: 'stale-item' } as any],
        };

        const result = assemblyTakeoffReducer(
          populatedState,
          testCaseAction({
            catalog: 'catalog',
            itemId: '',
            assemblyName: '',
            assemblyCategory: AssemblyCategory.Assembly,
          })
        );

        expect(result.specializedItems).toEqual([]);
      });
    });
  });

  describe('specializedStageItems', () => {
    it('should set specialized items when specializedStageItemsLoaded is dispatched', () => {
      const items = [
        {
          id: 'acc-1',
          contentType: 'item',
          description: 'Accessory 1',
          category: AssemblyCategory.SpecializedAccessories,
        },
      ] as any;

      const result = assemblyTakeoffReducer(state, AssemblyAction.specializedStageItemsLoaded({ items }));

      expect(result.specializedItems).toEqual(items);
    });

    it('should clear specialized items when specializedStageItemsLoadFailure is dispatched', () => {
      const populatedState = {
        ...state,
        specializedItems: [{ id: 'existing-item' } as any],
      };

      const result = assemblyTakeoffReducer(populatedState, AssemblyAction.specializedStageItemsLoadFailure());

      expect(result.specializedItems).toEqual([]);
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
            key: 'designation-key',
          } as Assembly,
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.annotationGroupId).toEqual('123456');
      expect(result.key).toEqual('designation-key');
    });

    it('should set the assembly parallel runs when assembly loaded', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
            parallelRuns: 4,
          } as Assembly,
        })
      );

      expect(result.assemblyParallelRuns).toEqual(4);
    });

    it('should default the assembly parallel runs to 1 when not provided', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
          } as Assembly,
        })
      );

      expect(result.assemblyParallelRuns).toEqual(1);
    });

    [AssemblyCategory.Assembly, AssemblyCategory.Designation].forEach((assemblyCategory) => {
      it(`should set assembly category as '${assemblyCategory}'  when assembly loaded`, () => {
        const result = assemblyTakeoffReducer(
          state,
          AssemblyAction.assemblyLoaded({
            assembly: {
              assemblyType: AssemblyType.LengthAndCount,
              items: <any>[],
              annotationGroupId: '123456',
              assemblyCategory,
            } as Assembly,
          })
        );
        expect(result.assemblyCategory).toEqual(assemblyCategory);
      });
    });

    it('should set specializedAssemblyDescription when assembly category is Specialized', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
            assemblyCategory: AssemblyCategory.SpecializedBase,
            description: 'Specialized description',
          } as Assembly,
        })
      );
      expect(result.specializedAssemblyDescription).toBe('Specialized description');
    });

    it('should set specializedAssemblyDescription to undefined when assembly category is not Specialized', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
            assemblyCategory: AssemblyCategory.Assembly,
            description: 'Some description',
          } as Assembly,
        })
      );
      expect(result.specializedAssemblyDescription).toBeUndefined();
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
        expect.objectContaining({ totalQuantity: 0, priceQuantity: 1, laborQuantity: 1 })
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
        expect.objectContaining({ totalQuantity: 0, priceQuantity: 1, laborQuantity: 2 })
      );
      expect(result.assemblyItems[1]).toEqual(
        expect.objectContaining({ totalQuantity: 0, priceQuantity: 100, laborQuantity: 1 })
      );
    });

    [
      {
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
      },
      {
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
      },
      {
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
      },
      {
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
      },
    ].forEach((testCase) => {
      it('should fill the assembly items calculation base values', () => {
        const items = <any>[
          {
            measureType: testCase.measureType,
            calculationBase: testCase.calculationBase,
          },
        ];

        const result = assemblyTakeoffReducer(
          state,
          AssemblyAction.assemblyLoaded({
            assembly: { assemblyType: AssemblyType.LengthAndCount, items: items } as Assembly,
          })
        );
        expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
        expect(result.assemblyItems[0]).toEqual(
          expect.objectContaining({
            measureType: testCase.measureType,
            calculationBase: testCase.expectedCalculationBase,
          })
        );
      });
    });

    [
      {
        frequency: 5,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 10,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        quantity: 10,
        assemblyCount: 0,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        quantity: 10,
        assemblyCount: NaN,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        quantity: 10,
        assemblyCount: undefined,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Count,
        quantity: 10,
        assemblyCount: null,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: 5,
        startingTotalQuantity: 25,
        expectedResult: 10,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: 0,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: NaN,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: undefined,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 5,
        measureType: ItemMeasureType.Length,
        calculationBase: CalculationBaseType.Length,
        quantity: 10,
        assemblyCount: 5,
        assemblyLength: null,
        startingTotalQuantity: 25,
        expectedResult: 0,
      },
      {
        frequency: 1,
        measureType: ItemMeasureType.Count,
        calculationBase: CalculationBaseType.Absolute,
        quantity: 5,
        assemblyCount: 2,
        assemblyLength: 3,
        startingTotalQuantity: 5,
        expectedResult: 5,
      },
    ].forEach((testCase) => {
      it(`should calulate the total quantity to ${testCase.expectedResult} if the calculationBase is ${testCase.calculationBase}`, () => {
        const items = <AssemblyItem[]>[
          {
            totalQuantity: testCase.startingTotalQuantity,
            measureType: testCase.measureType,
            calculationBase: testCase.calculationBase,
            quantity: testCase.quantity,
            frequency: testCase.frequency,
          },
        ];

        const result = assemblyTakeoffReducer(
          state,
          AssemblyAction.assemblyLoaded({
            assembly: {
              assemblyType: AssemblyType.LengthAndCount,
              items: items,
              count: testCase.assemblyCount,
              length: testCase.assemblyLength,
            } as Assembly,
          })
        );
        expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
        expect(result.assemblyItems[0]).toEqual(expect.objectContaining({ totalQuantity: testCase.expectedResult }));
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

      const testCases = [{ assemblyCount: 0 }, { assemblyCount: undefined }];
      testCases.forEach((testCase) => {
        const result = assemblyTakeoffReducer(
          testState,
          AssemblyAction.assemblyCountChanged({ count: testCase.assemblyCount })
        );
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

      const testCases = [{ assemblyLength: 0 }, { assemblyLength: undefined }];
      testCases.forEach((testCase) => {
        const result = assemblyTakeoffReducer(
          testState,
          AssemblyAction.assemblyLengthChanged({ length: testCase.assemblyLength })
        );
        expect(result.assemblyItems).toEqual(expectation);
      });
    });
  });

  describe('assemblyParallelRunsChanged', () => {
    it('should set assembly items totalQuantity based on parallel runs', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 2,
        assemblyLength: 3,
        assemblyParallelRuns: 1,
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 3 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, frequency: 2 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyParallelRunsChanged({ parallelRuns: 4 }));

      expect(result.assemblyParallelRuns).toEqual(4);
      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, totalQuantity: 16, frequency: 1 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, totalQuantity: 12, frequency: 3 },
        <AssemblyItem>{ calculationBase: CalculationBaseType.Absolute, quantity: 4, totalQuantity: 8, frequency: 2 },
      ]);
    });
  });

  describe('assemblyItemHowManyChanged', () => {
    it('should update matching assembly count items when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '1',
            frequency: 1,
          },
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            itemId: '1',
            frequency: 4,
          },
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Absolute,
            quantity: 1,
            itemId: '1',
            frequency: 1,
          },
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

    it('should update matching assembly length items when how many (count) grid column is changed but count and length are zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 0,
        assemblyLength: 0,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            itemId: '1',
            frequency: 4,
          },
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            measureType: ItemMeasureType.Count,
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '1',
            frequency: 1,
          },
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            measureType: ItemMeasureType.Count,
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '1',
            frequency: 1,
          },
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

  [SharedAssemblyTakeoffAction.takeoffAssembly, AssemblyAction.assemblySelected].forEach((testAction) => {
    describe(testAction.type, () => {
      it('should set isExistingAssembly to false', () => {
        const result = assemblyTakeoffReducer(state, testAction({} as any));

        expect(result.isExistingAssembly).toBe(false);
      });
    });
  });

  describe('assemblySelectedForEdit', () => {
    it('should set isExistingAssembly to true', () => {
      const result = assemblyTakeoffReducer(
        state,
        SharedAssemblyTakeoffAction.assemblySelectedForEdit({ assembly: {} } as any)
      );

      expect(result.isExistingAssembly).toBe(true);
    });

    it('should set the contentCatalog', () => {
      const result = assemblyTakeoffReducer(
        state,
        SharedAssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { catalog: Catalog.Assemblies } } as any)
      );

      expect(result.contentCatalog).toBe(Catalog.Assemblies);
    });
  });

  describe('assemblyItemHowOftenChanged', () => {
    it('should update matching assembly length items when how often (frequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            quantity: 1,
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            itemId: '1',
            measureType: ItemMeasureType.Count,
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            quantity: 1,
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

    it('should update matching assembly length items when how often (frequency) grid column is changed and length is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 0,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            quantity: 1,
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            quantity: 1,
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
        })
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            itemId: '1',
            quantity: 5,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Absolute,
        })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Absolute,
          frequency: 1,
          frequencyManuallyChanged: false,
          itemId: '1',
          quantity: 5,
          totalQuantity: 5,
        },
      ]);
    });

    it('should set assemblyItems details when the calculation base is changed to count when count is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 0,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
        })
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
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Length,
        })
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

    it('should update assemblyType to length if all assembly items are absolute', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 1,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1234',
            calculationBase: CalculationBaseType.Count,
            quantity: 6,
            frequency: 2,
            itemId: '1234',
            totalQuantity: 1,
          },
          <AssemblyItem>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Absolute,
            quantity: 3,
            frequency: 2,
            itemId: '9101112',
            totalQuantity: 1.5,
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Absolute,
        })
      );

      expect(result.assemblyItems).toEqual([
        <AssemblyItem>{
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Absolute,
          quantity: 6,
          frequency: 1,
          itemId: '1234',
          totalQuantity: 6,
          frequencyManuallyChanged: false,
        },
        <AssemblyItem>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Absolute,
          quantity: 3,
          frequency: 2,
          itemId: '9101112',
          totalQuantity: 1.5,
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Length);
      expect(result.isAllAbsoluteAssembly).toEqual(true);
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
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1234',
          calculationBase: CalculationBaseType.Count,
        })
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
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
        })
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
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
        })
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

  describe('assemblyCustomItemAdded', () => {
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
        AssemblyItemsAction.assemblyCustomItemAdded({ item: { itemId: 'item-id' } as any })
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
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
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
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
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
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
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
          <any>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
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
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            itemId: '161718',
          },
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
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
        <any>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Length,
        itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Absolute,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Absolute,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add a custom item and change the item's measure type from '${test.itemMeasureType}' to '${test.assemblyType}'
        so that it matches the assembly type when performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234', // Linked
          isExistingAssembly: test.isEditing,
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
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
        // Doesn't matter what kind of item is added since it will be converted to the assembly type and there will be at least one assembly which is not absolute
        expect(result.isAllAbsoluteAssembly).toEqual(false);
      });
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.LengthAndCount,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.LengthAndCount,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
      {
        currentCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.LengthAndCount,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.LengthAndCount,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep the measure type as is when the assembly type is 'length and count'
          and performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234', // Linked
          isExistingAssembly: test.isEditing,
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
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Count,
        expectedAssemblyType: AssemblyType.LengthAndCount,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep its measure type as is, if the assembly is in edit mode and the assembly is not linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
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
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            },
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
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
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
          item: <any>[{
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
          }],
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          calculationBase: CalculationBaseType.Count,
          measureType: ItemMeasureType.Count,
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
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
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
          <any>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
          item: <any>[{
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 6,
            unitPrice: 0,
            priceQuantity: 7,
            totalQuantity: 0,
            measureType: ItemMeasureType.Length,
            quantity: 8,
            itemId: '161718',
          }],
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          calculationBase: CalculationBaseType.Length,
          measureType: ItemMeasureType.Length,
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
        <any>{ calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Length,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Length,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Count,
        isEditing: true,
        expectedCalculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Absolute,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Absolute,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add an assembly item and change the items calculation base from ${test.calculationBase} to ${test.assemblyType}
        and set the to match the assembly type when performing ${test.isEditing ? 'edit' : 'recommended'} takeoff that is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: test.isEditing,
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
            item: <any>[{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            }],
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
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
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
        // It doesn't matter what kind of item is added since it will be converted
        // to the assembly type and there will be at least one assembly which is not absolute
        expect(result.isAllAbsoluteAssembly).toEqual(false);
      });
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        itemMeasureType: ItemMeasureType.Count,
        assemblyType: AssemblyType.LengthAndCount,
        expectedCalculationBase: CalculationBaseType.Count,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        itemMeasureType: ItemMeasureType.Length,
        assemblyType: AssemblyType.LengthAndCount,
        expectedCalculationBase: CalculationBaseType.Length,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep the measure type as is, if the assembly type is length and count if in edit mode and the assembly is linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '1234',
          isExistingAssembly: true,
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
            item: <any>[{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            }],
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
        ]);
        expect(result.assemblyType).toEqual(test.assemblyType);
        expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      });
    });

    [
      {
        currentCalculationBase: CalculationBaseType.Length,
        assemblyType: AssemblyType.Length,
        expectedCalculationBase: CalculationBaseType.Count,
        expectedAssemblyType: AssemblyType.LengthAndCount,
        calculationBase: CalculationBaseType.Count,
      },
      {
        currentCalculationBase: CalculationBaseType.Count,
        assemblyType: AssemblyType.Count,
        expectedCalculationBase: CalculationBaseType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount,
        calculationBase: CalculationBaseType.Length,
      },
    ].forEach((test) => {
      it(`should add an assembly item and keep its measure type as is, if the assembly is in edit mode and the assembly is not linked`, () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyItems: [
            <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
            <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
          ],
          assemblyType: test.assemblyType,
          annotationGroupId: '',
          isExistingAssembly: true,
        };

        const result = assemblyTakeoffReducer(
          testState,
          AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
            item: <any>[{
              frequency: 1,
              catalog: '',
              catalogNumber: '',
              laborHours: 0,
              laborQuantity: 1,
              unitPrice: 0,
              priceQuantity: 1,
              totalQuantity: 0,
              calculationBase: test.calculationBase,
              quantity: 1,
              itemId: '161718',
            }],
          })
        );
        expect(result.assemblyItems).toEqual([
          <any>{
            calculationBase: test.expectedCalculationBase,
            quantity: 1,
            itemId: '161718',
            frequency: 1,
            catalog: '',
            catalogNumber: '',
            laborHours: 0,
            laborQuantity: 1,
            unitPrice: 0,
            priceQuantity: 1,
            totalQuantity: 0,
          },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: test.currentCalculationBase, quantity: 4, frequency: 2, itemId: '131415' },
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
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false, //!!
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({
          item: <any>[{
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
          }],
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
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
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, itemId: '9101112' },
        <any>{ calculationBase: CalculationBaseType.Length, quantity: 4, frequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should add multiple assembly items from array and track all in newComponents', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' },
        ],
        assemblyType: AssemblyType.Length,
        isExistingAssembly: false,
        assemblyChanges: {
          headerUpdates: {},
          newComponents: {},
          componentUpdates: {},
          deletedComponentIds: [],
        },
      };

      const newItems = [
        <any>{
          assemblyItemId: 'item-1',
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 0,
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 2,
          itemId: '161718',
          frequency: 1,
        },
        <any>{
          assemblyItemId: 'item-2',
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 2,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 0,
          measureType: ItemMeasureType.Count,
          calculationBase: CalculationBaseType.Count,
          quantity: 3,
          itemId: '161719',
          frequency: 1,
        },
      ];

      const result = assemblyTakeoffReducer(testState, AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems }));

      expect(result.assemblyItems).toHaveLength(3);
      expect(result.assemblyItems[0].assemblyItemId).toBe('item-2');
      expect(result.assemblyItems[0].totalQuantity).toBe(15);
      expect(result.assemblyItems[1].assemblyItemId).toBe('item-1');
      expect(result.assemblyItems[1].totalQuantity).toBe(10);
      expect(result.assemblyItems[2].itemId).toBe('1234');
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
      expect(result.assemblyChanges.newComponents['item-1']).toBeDefined();
      expect(result.assemblyChanges.newComponents['item-2']).toBeDefined();
    });

    it('should add multiple assembly items with mixed calculation bases and update assemblyType accordingly', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 8,
        assemblyCount: 4,
        assemblyItems: [],
        assemblyType: undefined,
        isExistingAssembly: false,
      };

      const newItems = [
        <any>{
          assemblyItemId: 'mixed-item-1',
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 0,
          measureType: ItemMeasureType.Length,
          calculationBase: CalculationBaseType.Length,
          quantity: 2,
          itemId: '200001',
          frequency: 1,
        },
        <any>{
          assemblyItemId: 'mixed-item-2',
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
          itemId: '200002',
          frequency: 1,
        },
      ];

      const result = assemblyTakeoffReducer(testState, AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems }));

      expect(result.assemblyItems).toHaveLength(2);
      expect(result.assemblyItems[0].assemblyItemId).toBe('mixed-item-2');
      expect(result.assemblyItems[0].totalQuantity).toBe(4);
      expect(result.assemblyItems[1].assemblyItemId).toBe('mixed-item-1');
      expect(result.assemblyItems[1].totalQuantity).toBe(16);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.isAllAbsoluteAssembly).toEqual(false);
    });

    it('should add multiple items and set default values for null/undefined priceQuantity and laborQuantity across all items', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 5,
        assemblyCount: 2,
        assemblyItems: [],
        assemblyType: AssemblyType.Count,
        isExistingAssembly: false,
      };

      const newItems = [
        <any>{
          assemblyItemId: 'defaults-item-1',
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: null,
          unitPrice: 0,
          priceQuantity: null,
          totalQuantity: 0,
          calculationBase: CalculationBaseType.Count,
          quantity: null,
          itemId: '300001',
          frequency: 1,
        },
        <any>{
          assemblyItemId: 'defaults-item-2',
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: undefined,
          unitPrice: 0,
          priceQuantity: undefined,
          totalQuantity: 0,
          calculationBase: CalculationBaseType.Count,
          quantity: undefined,
          itemId: '300002',
          frequency: 1,
        },
      ];

      const result = assemblyTakeoffReducer(testState, AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems }));

      expect(result.assemblyItems).toHaveLength(2);
      expect(result.assemblyItems[0]).toEqual(
        expect.objectContaining({
          assemblyItemId: 'defaults-item-2',
          quantity: 1,
          laborQuantity: 1,
          priceQuantity: 1,
          totalQuantity: 2,
          frequency: 1,
        })
      );
      expect(result.assemblyItems[1]).toEqual(
        expect.objectContaining({
          assemblyItemId: 'defaults-item-1',
          quantity: 1,
          laborQuantity: 1,
          priceQuantity: 1,
          totalQuantity: 2,
          frequency: 1,
        })
      );
    });

    it('should preserve existing assemblyItems and prepend new items from array in correct order', () => {
      const existingItems = [
        <any>{ assemblyItemId: 'existing-1', calculationBase: CalculationBaseType.Count, quantity: 1, itemId: 'old-1' },
        <any>{ assemblyItemId: 'existing-2', calculationBase: CalculationBaseType.Length, quantity: 2, itemId: 'old-2' },
      ];

      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: existingItems,
        assemblyType: AssemblyType.LengthAndCount,
        isExistingAssembly: false,
      };

      const newItems = [
        <any>{
          assemblyItemId: 'new-1',
          catalog: '',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: 'new-item-1',
          frequency: 1,
          laborQuantity: 1,
          priceQuantity: 1,
        },
        <any>{
          assemblyItemId: 'new-2',
          catalog: '',
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          itemId: 'new-item-2',
          frequency: 1,
          laborQuantity: 1,
          priceQuantity: 1,
        },
      ];

      const result = assemblyTakeoffReducer(testState, AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems }));

      expect(result.assemblyItems).toHaveLength(4);
      expect(result.assemblyItems[0].assemblyItemId).toBe('new-2');
      expect(result.assemblyItems[1].assemblyItemId).toBe('new-1');
      expect(result.assemblyItems[2].assemblyItemId).toBe('existing-1');
      expect(result.assemblyItems[3].assemblyItemId).toBe('existing-2');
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

      const result = assemblyTakeoffReducer(testState, CoreTakeoffAction.descriptionUpdated({ description: 'test' }));

      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });

  describe('assemblyItemDeleted', () => {
    it('should set remove the deleted item from the assemblyItems list', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ assemblyItemId: 'id1234', calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ assemblyItemId: 'id5678', calculationBase: CalculationBaseType.Count, quantity: 2, itemId: '5678' },
          <any>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Length,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
          },
          <any>{
            assemblyItemId: 'id131415',
            calculationBase: CalculationBaseType.Length,
            quantity: 4,
            frequency: 2,
            itemId: '131415',
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1234' })
      );
      expect(result.assemblyItems).toEqual([
        <any>{ assemblyItemId: 'id5678', calculationBase: CalculationBaseType.Count, quantity: 2, itemId: '5678' },
        <any>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
        },
        <any>{
          assemblyItemId: 'id131415',
          calculationBase: CalculationBaseType.Length,
          quantity: 4,
          frequency: 2,
          itemId: '131415',
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should update the assemblyType if deleted item changes the assembly list type', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ assemblyItemId: 'id1234', calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Length,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
          },
          <any>{
            assemblyItemId: 'id131415',
            calculationBase: CalculationBaseType.Length,
            quantity: 4,
            frequency: 2,
            itemId: '131415',
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1234' })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
        },
        <any>{
          assemblyItemId: 'id131415',
          calculationBase: CalculationBaseType.Length,
          quantity: 4,
          frequency: 2,
          itemId: '131415',
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Length);
    });

    it('should change catalog from Assemblies to EstimateAssembly when item is deleted from the assemblyItems list', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <any>{ assemblyItemId: 'id1234', calculationBase: CalculationBaseType.Count, quantity: 1, itemId: '1234' },
          <any>{ assemblyItemId: 'id5678', calculationBase: CalculationBaseType.Count, quantity: 2, itemId: '5678' },
          <any>{
            assemblyItemId: 'id9101112',
            calculationBase: CalculationBaseType.Length,
            quantity: 3,
            frequency: 1,
            itemId: '9101112',
          },
          <any>{
            assemblyItemId: 'id131415',
            calculationBase: CalculationBaseType.Length,
            quantity: 4,
            frequency: 2,
            itemId: '131415',
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1234' })
      );
      expect(result.assemblyItems).toEqual([
        <any>{ assemblyItemId: 'id5678', calculationBase: CalculationBaseType.Count, quantity: 2, itemId: '5678' },
        <any>{
          assemblyItemId: 'id9101112',
          calculationBase: CalculationBaseType.Length,
          quantity: 3,
          frequency: 1,
          itemId: '9101112',
        },
        <any>{
          assemblyItemId: 'id131415',
          calculationBase: CalculationBaseType.Length,
          quantity: 4,
          frequency: 2,
          itemId: '131415',
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.EstimateAssembly);
    });
  });

  describe('assembly change tracking', () => {
    let state: AssemblyTakeoffState;

    beforeEach(() => {
      state = {
        ...initialState,
        assemblyChanges: {
          headerUpdates: {},
          newComponents: {},
          componentUpdates: {},
          deletedComponentIds: [],
        },
        assemblyItems: [],
        assemblyCount: 10,
        assemblyLength: 20,
      };
    });

    describe('header updates tracking', () => {
      it.each([
        [
          'description change',
          CoreTakeoffAction.descriptionUpdated({ description: 'New Description' }),
          { description: 'New Description' },
        ],
        ['count change', AssemblyAction.assemblyCountChanged({ count: 15 }), { count: 15 }],
        ['length change', AssemblyAction.assemblyLengthChanged({ length: 25 }), { length: 25 }],
      ])('should track %s in headerUpdates', (_, action, expectedUpdate) => {
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.headerUpdates).toMatchObject(expectedUpdate);
      });

      it('should accumulate multiple header updates', () => {
        let result = assemblyTakeoffReducer(state, CoreTakeoffAction.descriptionUpdated({ description: 'Test' }));
        result = assemblyTakeoffReducer(result, AssemblyAction.assemblyCountChanged({ count: 15 }));
        result = assemblyTakeoffReducer(result, AssemblyAction.assemblyLengthChanged({ length: 25 }));

        expect(result.assemblyChanges.headerUpdates).toEqual({
          description: 'Test',
          count: 15,
          length: 25,
        });
      });
    });

    describe('component addition tracking', () => {
      it('should track newly added custom item in newComponents', () => {
        const newItem: AssemblyItem = {
          assemblyItemId: 'new-item-1',
          itemDescription: 'Custom Item',
          quantity: 1,
          frequency: 1,
          calculationBase: CalculationBaseType.Count,
          catalog: Catalog.Custom,
          itemId: 'custom-1',
          measureType: 1,
          totalQuantity: 0,
        } as any;

        const action = AssemblyItemsAction.assemblyCustomItemAdded({ item: newItem });
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.newComponents['new-item-1']).toBeDefined();
        expect(result.assemblyChanges.newComponents['new-item-1'].itemDescription).toBe('Custom Item');
        expect(result.contentCatalog).toBe(Catalog.EstimateAssembly);
      });

      it('should track newly added catalog item in newComponents', () => {
        const newItem: AssemblyItem = {
          assemblyItemId: 'loaded-item-1',
          itemDescription: 'Loaded Item',
          quantity: 2,
          calculationBase: CalculationBaseType.Length,
          catalog: Catalog.Assemblies,
          itemId: 'lib-1',
          measureType: 2,
          totalQuantity: 0,
        } as any;

        const action = AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: [newItem] });
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.newComponents['loaded-item-1']).toBeDefined();
        expect(result.assemblyItems.length).toBe(1);
      });
    });

    describe('component update tracking', () => {
      beforeEach(() => {
        state.assemblyItems = [
          {
            assemblyItemId: 'existing-item-1',
            itemDescription: 'Existing Item',
            quantity: 5,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
            totalQuantity: 50,
          } as any,
        ];
      });

      it.each([
        [
          'quantity change',
          AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'existing-item-1', count: 10 }),
          { lineItemId: 'existing-item-1', itemQuantity: 10 },
        ],
        [
          'frequency change',
          AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'existing-item-1', frequency: 2 }),
          { lineItemId: 'existing-item-1', itemFrequency: 2 },
        ],
        [
          'calculation base change',
          AssemblyItemsAction.assemblyItemCalculationBaseChanged({
            assemblyItemId: 'existing-item-1',
            calculationBase: CalculationBaseType.Length,
          }),
          { lineItemId: 'existing-item-1', calculationBaseType: CalculationBaseType.Length },
        ],
      ])('should track %s in componentUpdates', (_, action, expectedUpdate) => {
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.componentUpdates['existing-item-1']).toMatchObject(expectedUpdate);
      });

      it('should accumulate multiple updates to the same component', () => {
        let result = assemblyTakeoffReducer(
          state,
          AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'existing-item-1', count: 10 })
        );
        result = assemblyTakeoffReducer(
          result,
          AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'existing-item-1', frequency: 2 })
        );

        expect(result.assemblyChanges.componentUpdates['existing-item-1']).toEqual({
          lineItemId: 'existing-item-1',
          itemQuantity: 10,
          itemFrequency: 2,
        });
      });

      it('should merge updates into newComponents if component was newly added', () => {
        const newItem: AssemblyItem = {
          assemblyItemId: 'new-item-1',
          itemDescription: 'New Item',
          quantity: 1,
          frequency: 2,
          calculationBase: CalculationBaseType.Count,
          catalog: Catalog.Custom,
          itemId: 'custom-1',
          measureType: 1,
          totalQuantity: 0,
        } as any;

        let result = assemblyTakeoffReducer(state, AssemblyItemsAction.assemblyCustomItemAdded({ item: newItem }));
        result = assemblyTakeoffReducer(
          result,
          AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'new-item-1', count: 5 })
        );

        expect(result.assemblyChanges.newComponents['new-item-1']).toBeDefined();
        expect(result.assemblyChanges.newComponents['new-item-1'].quantity).toBe(5);
        expect(result.assemblyChanges.componentUpdates['new-item-1']).toBeUndefined();
      });
    });

    describe('component deletion tracking', () => {
      beforeEach(() => {
        state.assemblyItems = [
          {
            assemblyItemId: 'item-to-delete',
            itemDescription: 'Item To Delete',
            quantity: 5,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
            totalQuantity: 50,
          } as AssemblyItem,
        ];
      });

      it('should add deleted ID to deletedComponentIds', () => {
        const action = AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'item-to-delete' });
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.deletedComponentIds).toContain('item-to-delete');
        expect(result.assemblyItems.length).toBe(0);
      });

      it('should remove newly added component from newComponents when deleted', () => {
        const newItem: AssemblyItem = {
          estimateLineItemId: '',
          itemType: 'AssemblyItem',
          laborHours: 0.1,
          laborQuantity: 1,
          priceQuantity: 1,
          assemblyItemId: 'new-item-1',
          itemDescription: 'New Item',
          quantity: 1,
          frequency: 1,
          calculationBase: CalculationBaseType.Count,
          catalog: Catalog.Custom,
          itemId: 'custom-1',
          measureType: 1,
          totalQuantity: 0,
          laborValues: {},
          unitPrice: 1,
        } as any;

        let result = assemblyTakeoffReducer(state, AssemblyItemsAction.assemblyCustomItemAdded({ item: newItem }));
        result = assemblyTakeoffReducer(
          result,
          AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'new-item-1' })
        );

        expect(result.assemblyChanges.newComponents['new-item-1']).toBeUndefined();
        expect(result.assemblyChanges.deletedComponentIds).not.toContain('new-item-1');
      });

      it('should remove pending updates when deleting an updated component', () => {
        state.assemblyChanges.componentUpdates = {
          'item-to-delete': { lineItemId: 'item-to-delete', itemQuantity: 10 },
        };

        const action = AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'item-to-delete' });
        const result = assemblyTakeoffReducer(state, action);

        expect(result.assemblyChanges.componentUpdates['item-to-delete']).toBeUndefined();
        expect(result.assemblyChanges.deletedComponentIds).toContain('item-to-delete');
      });
    });

    describe('initialization', () => {
      it('should be initialized on assembly loaded', () => {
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
        expect(result.assemblyChanges).toEqual({
          headerUpdates: {},
          newComponents: {},
          componentUpdates: {},
          deletedComponentIds: [],
        });
      });
    });
  });

  describe('specializedAssemblyDescriptionChanged', () => {
    it('should set the specializedAssemblyDescription on the state', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.specializedAssemblyDescriptionChanged({ description: 'My description' })
      );

      expect(result.specializedAssemblyDescription).toBe('My description');
    });
  });

  [AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly].forEach((testAction) => {
    describe(`${testAction.type} preview state reset`, () => {
      it('should reset previewItems to an empty array', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          previewItems: [<any>{ assemblyItemId: 'item-1' }],
        };

        const result = assemblyTakeoffReducer(
          testState,
          testAction({ catalog: 'test-catalog', itemId: '', assemblyName: '', assemblyCategory: AssemblyCategory.Assembly })
        );

        expect(result.previewItems).toEqual([]);
      });

      it('should reset previewTotalPrice to 0', () => {
        const testState: AssemblyTakeoffState = { ...state, previewTotalPrice: 99.99 };

        const result = assemblyTakeoffReducer(
          testState,
          testAction({ catalog: 'test-catalog', itemId: '', assemblyName: '', assemblyCategory: AssemblyCategory.Assembly })
        );

        expect(result.previewTotalPrice).toBe(0);
      });

      it('should reset previewTotalLabor to 0', () => {
        const testState: AssemblyTakeoffState = { ...state, previewTotalLabor: 5.5 };

        const result = assemblyTakeoffReducer(
          testState,
          testAction({ catalog: 'test-catalog', itemId: '', assemblyName: '', assemblyCategory: AssemblyCategory.Assembly })
        );

        expect(result.previewTotalLabor).toBe(0);
      });
    });
  });

  describe('assemblyItemsAddedToPreview', () => {
    it('should append the current assemblyItems to previewItems', () => {
      const existing = [<AssemblyItem>{ assemblyItemId: 'prev-1', itemDescription: 'prev', quantity: 1, frequency: 1, totalQuantity: 1 }];
      const current = [<AssemblyItem>{ assemblyItemId: 'item-1', itemDescription: 'current', quantity: 2, frequency: 1, totalQuantity: 2 }];
      const testState: AssemblyTakeoffState = {
        ...state,
        previewItems: existing,
        assemblyItems: current,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyItemsAddedToPreview());

      expect(result.previewItems).toHaveLength(2);
      expect(result.previewItems[0].assemblyItemId).toBe('prev-1');
      expect(result.previewItems[1].assemblyItemId).toBe('item-1');
    });

    it('should result in an empty previewItems when there are no assemblyItems', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        previewItems: [],
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyItemsAddedToPreview());

      expect(result.previewItems).toEqual([]);
    });
  });

  describe('previewPriceAndLaborCalculated', () => {
    it('should set the previewTotalPrice on the state', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.previewPriceAndLaborCalculated({ totalPrice: 123.45, totalLabor: 6.78 })
      );

      expect(result.previewTotalPrice).toBe(123.45);
    });

    it('should set the previewTotalLabor on the state', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.previewPriceAndLaborCalculated({ totalPrice: 0, totalLabor: 9.99 })
      );

      expect(result.previewTotalLabor).toBe(9.99);
    });
  });
});
