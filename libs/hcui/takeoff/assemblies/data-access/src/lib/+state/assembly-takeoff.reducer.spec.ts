import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  Assembly,
  AssemblyItem,
  SpecializedItemContentType,
  SpecializedPreviewAssemblyItem,
  StageHeader,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';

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

      describe(`${testCaseAction.type} preview state reset`, () => {
        it('should reset previewItems to an empty array', () => {
          const testState: AssemblyTakeoffState = {
            ...state,
            previewItems: [<any>{ assemblyItemId: 'item-1' }],
          };

          const result = assemblyTakeoffReducer(
            testState,
            testCaseAction({
              catalog: 'test-catalog',
              itemId: '',
              assemblyName: '',
              assemblyCategory: AssemblyCategory.Assembly,
            })
          );

          expect(result.previewItems).toEqual([]);
        });

        it('should reset previewTotalPrice to 0', () => {
          const testState: AssemblyTakeoffState = { ...state, previewTotalPrice: 99.99 };

          const result = assemblyTakeoffReducer(
            testState,
            testCaseAction({
              catalog: 'test-catalog',
              itemId: '',
              assemblyName: '',
              assemblyCategory: AssemblyCategory.Assembly,
            })
          );

          expect(result.previewTotalPrice).toBe(0);
        });

        it('should reset previewTotalLabor to 0', () => {
          const testState: AssemblyTakeoffState = { ...state, previewTotalLabor: 5.5 };

          const result = assemblyTakeoffReducer(
            testState,
            testCaseAction({
              catalog: 'test-catalog',
              itemId: '',
              assemblyName: '',
              assemblyCategory: AssemblyCategory.Assembly,
            })
          );

          expect(result.previewTotalLabor).toBe(0);
        });
      });

      describe(testCaseAction.type, () => {
        it('should set isExistingAssembly to false', () => {
          const result = assemblyTakeoffReducer(state, testCaseAction({} as any));

          expect(result.isExistingAssembly).toBe(false);
        });
      });

      it('should set selectedStageHeader to undefined when assembly category is not SpecializedBase', () => {
        const result = assemblyTakeoffReducer(
          state,
          testCaseAction({
            catalog: 'test-catalog',
            itemId: '',
            assemblyName: '',
            assemblyCategory: AssemblyCategory.Assembly,
          })
        );

        expect(result.selectedStageHeader).toBeUndefined();
      });

      it('should set selectedStageHeader to the provided header when assembly category is SpecializedBase', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyCategory: AssemblyCategory.SpecializedBase,
        };
        const result = assemblyTakeoffReducer(
          testState,
          testCaseAction({
            catalog: 'test-catalog',
            itemId: '',
            assemblyName: '',
            assemblyCategory: AssemblyCategory.SpecializedBase,
          })
        );
        expect(result.selectedStageHeader.category).toBe(AssemblyCategory.SpecializedBase);
        expect(result.selectedStageHeader.numberOfRuns).toBe(1);
      });
    });
  });

  describe('specializedStageItems', () => {
    it('should set specialized items when specializedStageItemsLoaded is dispatched without append', () => {
      const items = [
        {
          id: 'acc-1',
          contentType: 'item',
          description: 'Accessory 1',
          category: AssemblyCategory.SpecializedAccessories,
        },
      ] as any;

      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.specializedStageItemsLoaded({ items, append: false })
      );

      expect(result.specializedItems).toEqual(items);
    });

    it('should merge specialized items when specializedStageItemsLoaded is dispatched with append=true', () => {
      const existingItems = [
        {
          id: 'wiring-1',
          contentType: 'list',
          description: 'Wiring List 1',
          category: AssemblyCategory.SpecializedWiring,
          parentListId: 'parent-1',
        },
      ] as any;
      const populatedState = { ...state, specializedItems: existingItems };

      const newItems = [
        {
          id: 'wiring-child-1',
          contentType: 'item',
          description: 'Wiring Child Item',
          category: AssemblyCategory.SpecializedWiring,
          parentListId: 'parent-1',
        },
      ] as any;

      const result = assemblyTakeoffReducer(
        populatedState,
        AssemblyAction.specializedStageItemsLoaded({ items: newItems, append: true, listId: 'parent-1' })
      );

      // Should merge new items with existing items
      expect(result.specializedItems.length).toBeGreaterThanOrEqual(newItems.length);
      expect(result.specializedItems).toContainEqual(newItems[0]);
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

    it('should update assembly type on selectedStageHeader when selectedStageHeader exists', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: { headerKey: 'header-1', assemblyType: AssemblyType.Length } as StageHeader,
      };
      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.assemblyLoaded({
          assembly: {
            assemblyType: AssemblyType.LengthAndCount,
            items: <any>[],
          } as Assembly,
        })
      );
      expect(result.selectedStageHeader.assemblyType).toEqual(AssemblyType.LengthAndCount);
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
      it(`should calculate the total quantity to ${testCase.expectedResult} if the calculationBase is ${testCase.calculationBase}`, () => {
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

    it('should update count on selectedStageHeader when selectedStageHeader exists', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: { headerKey: 'header-1', count: 5 } as StageHeader,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyCountChanged({ count: 99 }));

      expect(result.selectedStageHeader.count).toBe(99);
    });

    it('should set selectedStageHeader to undefined when it does not exist', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: undefined,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyCountChanged({ count: 99 }));

      expect(result.selectedStageHeader).toBeUndefined();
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

    it('should update length on selectedStageHeader when selectedStageHeader exists', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: { headerKey: 'header-1', length: 5 } as StageHeader,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyLengthChanged({ length: 99 }));

      expect(result.selectedStageHeader.length).toBe(99);
    });

    it('should set selectedStageHeader to undefined when it does not exist', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: undefined,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.assemblyLengthChanged({ length: 99 }));

      expect(result.selectedStageHeader).toBeUndefined();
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

    it('should update length values from selectedStageHeader when the new assembly type is count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Length,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Length,
        selectedStageHeader: {
          headerKey: 'header-1',
          length: 10,
          lengthMultiplier: 1,
          lengthAddition: 15,
        } as StageHeader,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Count,
        })
      );
      expect(result.selectedStageHeader.length).toBeUndefined();
      expect(result.selectedStageHeader.lengthMultiplier).toBeUndefined();
      expect(result.selectedStageHeader.lengthAddition).toBeUndefined();
    });

    it('should update count/length values from selectedStageHeader when the new assembly type is length and assembly category is other than SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 4,
        assemblyCount: 2,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Length,
        selectedStageHeader: { headerKey: 'header-1', count: 2 } as StageHeader,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
      );
      expect(result.selectedStageHeader.count).toBeUndefined();
      expect(result.selectedStageHeader.length).toBe(4);
      expect(result.selectedStageHeader.lengthMultiplier).toBe(1);
      expect(result.selectedStageHeader.lengthAddition).toBe(0);
    });

    it('should update count/length values from selectedStageHeader when the new assembly type is length and assembly category is SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 4,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Length,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'h1',
              description: 'base header',
              count: undefined,
              length: 3,
              numberOfRuns: 1,
              category: AssemblyCategory.SpecializedBase,
              assemblyType: AssemblyType.Length,
              totalPrice: 0,
              totalLabor: 0,
              isEditing: false,
              metadata: {
                createdDate: new Date(),
              },
            },
          ],
        },
        selectedStageHeader: { headerKey: 'header-2', count: 4 } as StageHeader,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
      );
      expect(result.selectedStageHeader.count).toBeUndefined();
      expect(result.selectedStageHeader.length).toBe(3);
      expect(result.selectedStageHeader.lengthMultiplier).toBe(1);
      expect(result.selectedStageHeader.lengthAddition).toBe(15);
    });

    it('should update count/length values from selectedStageHeader when the new assembly type is length, assembly category is SpecializedWiring and a previous header with different than default length addition value was added', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 4,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Count,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'h1',
              description: 'base header',
              count: undefined,
              length: 3,
              numberOfRuns: 1,
              category: AssemblyCategory.SpecializedBase,
              assemblyType: AssemblyType.Length,
              totalPrice: 0,
              totalLabor: 0,
              isEditing: false,
              metadata: {
                createdDate: new Date(Date.now() - 1000 * 60), // 1 minute ago
              },
            },
          ],
          [AssemblyCategory.SpecializedWiring]: [
            {
              headerKey: 'header-3',
              assemblyHeaderId: 'h3',
              description: 'header',
              count: undefined,
              length: 3,
              numberOfRuns: 1,
              lengthAddition: 20,
              category: AssemblyCategory.SpecializedWiring,
              assemblyType: AssemblyType.Length,
              totalPrice: 0,
              totalLabor: 0,
              isEditing: false,
              metadata: {
                createdDate: new Date(),
              },
            },
            {
              headerKey: 'header-3',
              assemblyHeaderId: 'h3',
              description: 'header',
              count: undefined,
              length: 3,
              numberOfRuns: 1,
              lengthAddition: 20,
              category: AssemblyCategory.SpecializedWiring,
              assemblyType: AssemblyType.Length,
              totalPrice: 0,
              totalLabor: 0,
              isEditing: false,
              metadata: {
                createdDate: new Date(Date.now() - 1000 * 120), // 2 minutes ago
              },
            },
          ],
        },
        selectedStageHeader: { headerKey: 'header-3', count: 4, metadata: { createdDate: new Date() } } as StageHeader,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
      );
      expect(result.selectedStageHeader.count).toBeUndefined();
      expect(result.selectedStageHeader.length).toBe(3);
      expect(result.selectedStageHeader.lengthMultiplier).toBe(1);
      expect(result.selectedStageHeader.lengthAddition).toBe(20);
    });

    it('should update count/length values from selectedStageHeader when the current assembly type is length, the new assembly type is length and count and assembly category is other than SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 4,
        assemblyCount: 2,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
          <AssemblyItem>{
            assemblyItemId: 'id2',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Length,
        selectedStageHeader: { headerKey: 'header-1', count: 2 } as StageHeader,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
      );
      expect(result.selectedStageHeader.count).toBe(2);
      expect(result.selectedStageHeader.length).toBe(4);
      expect(result.selectedStageHeader.lengthMultiplier).toBe(1);
      expect(result.selectedStageHeader.lengthAddition).toBe(0);
    });

    it('should update count/length values from selectedStageHeader when the current assembly type is count, the new assembly type is length and count and assembly category is other than SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 2,
        assemblyItems: [
          <AssemblyItem>{
            assemblyItemId: 'id1',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
          <AssemblyItem>{
            assemblyItemId: 'id2',
            calculationBase: CalculationBaseType.Count,
            frequency: 1,
            itemId: '1',
            quantity: 1,
          },
        ],
        assemblyType: AssemblyType.Count,
        selectedStageHeader: { headerKey: 'header-1', count: 2 } as StageHeader,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({
          assemblyItemId: 'id1',
          calculationBase: CalculationBaseType.Length,
        })
      );
      expect(result.selectedStageHeader.count).toBe(2);
      expect(result.selectedStageHeader.length).toBeUndefined();
      expect(result.selectedStageHeader.lengthMultiplier).toBe(1);
      expect(result.selectedStageHeader.lengthAddition).toBe(0);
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

    it('should update selected stage header assembly type when adding a custom item in stage context', () => {
      const existingHeader = {
        headerKey: 'selected-stage-header',
        assemblyHeaderId: 'stage-item-id',
        description: 'Existing Header',
        count: 2,
        length: 10,
        numberOfRuns: 4,
        category: AssemblyCategory.SpecializedAccessories,
        assemblyType: AssemblyType.Length,
        totalPrice: 0,
        totalLabor: 0,
        isEditing: true,
        metadata: {
          createdDate: new Date(),
        },
      };

      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageHeader: existingHeader,
        assemblyCount: 2,
        assemblyLength: 10,
        assemblyItems: [
          <any>{
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            frequency: 1,
            itemId: 'existing-item',
          },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyCustomItemAdded({
          item: <any>{
            assemblyItemId: 'custom-stage-item-2',
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: 'new-item-id-2',
          },
        })
      );

      expect(result.assemblyType).toBe(AssemblyType.LengthAndCount);
      expect(result.selectedStageHeader.assemblyType).toBe(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toBe(Catalog.Assemblies);
      expect(result.assemblyChanges).toEqual(testState.assemblyChanges);
    });

    it('should create stage header if none exists when adding a custom item in stage context', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageHeader: undefined,
        assemblyCount: 2,
        assemblyLength: 10,
        assemblyItems: [
          <any>{
            calculationBase: CalculationBaseType.Length,
            quantity: 1,
            frequency: 1,
            itemId: 'existing-item',
          },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.assemblyCustomItemAdded({
          item: <any>{
            assemblyItemId: 'custom-stage-item-2',
            calculationBase: CalculationBaseType.Count,
            quantity: 1,
            itemId: 'new-item-id-2',
          },
        })
      );

      expect(result.selectedStageHeader.assemblyType).toBe(AssemblyType.LengthAndCount);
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
          item: <any>[
            {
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
          ],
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
          item: <any>[
            {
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
            },
          ],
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
            item: <any>[
              {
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
            ],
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
            item: <any>[
              {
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
            ],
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
            item: <any>[
              {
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
            ],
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
          item: <any>[
            {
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
          ],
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
        assemblyItems: [<any>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemId: '1234' }],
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

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems })
      );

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

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems })
      );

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

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems })
      );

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
        <any>{
          assemblyItemId: 'existing-2',
          calculationBase: CalculationBaseType.Length,
          quantity: 2,
          itemId: 'old-2',
        },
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

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: newItems })
      );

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

  describe('assemblyCategoryChanged', () => {
    it('should set assemblyCategory when action is dispatched', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyAction.assemblyCategoryChanged({ category: AssemblyCategory.SpecializedAccessories })
      );

      expect(result.assemblyCategory).toBe(AssemblyCategory.SpecializedAccessories);
    });

    it('should clear assemblyType, assemblyLength, assemblyCount, assemblyItems, selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyType: AssemblyType.Length,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'old-item' }],
        selectedStageHeader: {} as StageHeader,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.assemblyCategoryChanged({ category: AssemblyCategory.SpecializedAccessories })
      );

      expect(result.assemblyType).toBeUndefined();
      expect(result.assemblyLength).toBeUndefined();
      expect(result.assemblyCount).toBeUndefined();
      expect(result.assemblyItems).toEqual([]);
      expect(result.selectedStageHeader).toBeUndefined();
    });
  });

  describe('specializedStageItemSelected', () => {
    it('should set selectedStageItem', () => {
      const item = { id: 'stage-item-1', description: 'Item 1' } as any;

      const result = assemblyTakeoffReducer(state, AssemblyAction.specializedStageItemSelected({ item }));

      expect(result.selectedStageItem).toEqual(item);
    });

    it('should clear assemblyItems', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'old-item' }],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.specializedStageItemSelected({ item: { id: 'stage-item-1' } as any })
      );

      expect(result.assemblyItems).toEqual([]);
    });

    it('should clear selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: {} as StageHeader,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.specializedStageItemSelected({ item: { id: 'stage-item-1' } as any })
      );

      expect(result.selectedStageHeader).toBeUndefined();
    });
  });

  describe('specializedStageItemDetailsLoaded', () => {
    it('should set assemblyItems with calculated totalQuantity', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedAccessories,
          description: 'Accessory',
        } as any,
      };
      const items = [<AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1 }];

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items }));

      expect(result.assemblyItems).toHaveLength(1);
    });

    it('should set assemblyItems with calculated totalQuantity when assembly category is SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        assemblyCount: 10,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedWiring,
          description: 'Wiring',
        } as any,
        selectedStageHeader: {
          headerKey: 'header-1',
          assemblyHeaderId: 'id-1',
          description: 'Wiring Header',
          count: 10,
          assemblyType: AssemblyType.Count,
          numberOfRuns: 2,
          lengthMultiplier: 1,
          lengthAddition: 15,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        } as StageHeader,
      };
      const items = [<AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1 }];

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items }));

      expect(result.assemblyItems[0].totalQuantity).toBe(20);
    });

    it('should create a stageHeader using the length from the base header and set selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedWiring,
          description: 'Wire',
        } as any,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'base-header',
              description: 'Base Header',
              assemblyCategory: AssemblyCategory.SpecializedBase,
              length: 10,
              metadata: {
                createdDate: new Date(),
              },
            } as any,
          ],
        },
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items: [] }));

      expect(result.selectedStageHeader).toBeTruthy();
      expect(result.selectedStageHeader.assemblyHeaderId).toBe('stage-item-1');
      expect(result.selectedStageHeader.length).toBe(10);
    });

    it('should create a stageHeader using 1 as default value for length if the base header is Count and set selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedWiring,
          description: 'Wire',
        } as any,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'base-header',
              description: 'Base Header',
              assemblyCategory: AssemblyCategory.SpecializedBase,
              count: 10,
              assemblyType: AssemblyType.Count,
              metadata: {
                createdDate: new Date(),
              },
            } as any,
          ],
        },
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items: [] }));

      expect(result.selectedStageHeader).toBeTruthy();
      expect(result.selectedStageHeader.assemblyHeaderId).toBe('stage-item-1');
      expect(result.selectedStageHeader.length).toBe(1);
    });

    it('should create a stageHeader using the numberOfRuns from the base header and set selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedAccessories,
          description: 'My Accessory',
        } as any,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'base-header',
              description: 'Base Header',
              assemblyCategory: AssemblyCategory.SpecializedBase,
              numberOfRuns: 1,
              metadata: {
                createdDate: new Date(),
              },
            } as any,
          ],
        },
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items: [] }));

      expect(result.selectedStageHeader).toBeTruthy();
      expect(result.selectedStageHeader.assemblyHeaderId).toBe('stage-item-1');
      expect(result.selectedStageHeader.description).toBe('My Accessory');
      expect(result.selectedStageHeader.isEditing).toBe(true);
      expect(result.selectedStageHeader.numberOfRuns).toBe(1);
    });

    it('should create a stageHeader using the numberOfRuns from the last added header and set selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedAccessories,
          description: 'My Accessory',
        } as any,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'header-1',
              assemblyHeaderId: 'base-header',
              description: 'Base Header',
              assemblyCategory: AssemblyCategory.SpecializedBase,
              numberOfRuns: 1,
              metadata: {
                createdDate: new Date(Date.now() - 1000 * 60), // 1 minute ago
              },
            } as any,
          ],
          [AssemblyCategory.SpecializedAccessories]: [
            {
              headerKey: 'header-2',
              assemblyHeaderId: 'accessory-header',
              description: 'Accessory Header',
              assemblyCategory: AssemblyCategory.SpecializedAccessories,
              numberOfRuns: 2,
              metadata: {
                createdDate: new Date(),
              },
            } as any,
          ],
        },
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items: [] }));

      expect(result.selectedStageHeader).toBeTruthy();
      expect(result.selectedStageHeader.assemblyHeaderId).toBe('stage-item-1');
      expect(result.selectedStageHeader.description).toBe('My Accessory');
      expect(result.selectedStageHeader.isEditing).toBe(true);
      expect(result.selectedStageHeader.numberOfRuns).toBe(2);
    });

    it('should set assemblyType from items', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedAccessories,
          description: 'A',
        } as any,
      };
      const items = [<AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 1, frequency: 1 }];

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items }));

      expect(result.assemblyType).toBe(AssemblyType.Count);
    });

    it('should default priceQuantity and laborQuantity to 1', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: {
          id: 'stage-item-1',
          category: AssemblyCategory.SpecializedAccessories,
          description: 'A',
        } as any,
      };
      const items = [
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          frequency: 1,
          priceQuantity: NaN,
          laborQuantity: NaN,
        },
      ];

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoaded({ items }));

      expect(result.assemblyItems[0].priceQuantity).toBe(1);
      expect(result.assemblyItems[0].laborQuantity).toBe(1);
    });

    it('should keep valid priceQuantity and laborQuantity when they are non-zero numbers', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: {
          id: 'stage-item-1',
          description: 'Test',
          category: AssemblyCategory.SpecializedAccessories,
        } as any,
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.specializedStageItemDetailsLoaded({
          items: [
            <any>{
              calculationBase: CalculationBaseType.Count,
              quantity: 1,
              frequency: 1,
              priceQuantity: 5,
              laborQuantity: 3,
            },
          ],
        })
      );

      expect(result.assemblyItems[0].priceQuantity).toBe(5);
      expect(result.assemblyItems[0].laborQuantity).toBe(3);
    });

    it('should return state unchanged when selectedStageItem is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: undefined,
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.specializedStageItemDetailsLoaded({
          items: [<any>{ calculationBase: CalculationBaseType.Count, quantity: 1, frequency: 1 }],
        })
      );

      expect(result).toBe(testState);
    });
  });

  describe('specializedStageItemDetailsLoadFailure', () => {
    it('should clear assemblyItems', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'existing-item' }],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDetailsLoadFailure());

      expect(result.assemblyItems).toEqual([]);
    });
  });

  describe('addedStageItemDetailsLoaded', () => {
    it('should prepend items to assemblyItems with defaults applied', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'existing' }],
        stageHeaders: {},
      };
      const newItems = [
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Count,
          quantity: 3,
          frequency: 2,
          priceQuantity: NaN,
          laborQuantity: 0,
          itemDescription: 'New Item',
        },
      ];

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedStageItemDetailsLoaded({ items: newItems })
      );

      expect(result.assemblyItems).toHaveLength(2);
      expect(result.assemblyItems[0].frequency).toBe(1);
      expect(result.assemblyItems[0].quantity).toBe(3);
      expect(result.assemblyItems[0].priceQuantity).toBe(1);
      expect(result.assemblyItems[0].laborQuantity).toBe(1);
      expect(result.assemblyItems[0].totalQuantity).toBe(0);
    });

    it('should update existing stageHeader assemblyType when selectedStageHeader is set', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        assemblyItems: [],
        selectedStageHeader: {
          headerKey: 'existing-header',
          assemblyHeaderId: 'h1',
          description: 'Existing Header',
          count: 2,
          length: 4,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
      };
      const newItems = [
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemDescription: 'Wire' },
      ];

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedStageItemDetailsLoaded({ items: newItems })
      );

      expect(result.selectedStageHeader.assemblyType).toBe(AssemblyType.Length);
    });

    it('should keep valid priceQuantity and laborQuantity when they are non-zero numbers', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        assemblyItems: [],
        stageHeaders: {},
      };
      const newItems = [
        <AssemblyItem>{
          calculationBase: CalculationBaseType.Count,
          quantity: 1,
          priceQuantity: 5,
          laborQuantity: 3,
          itemDescription: 'Item',
        },
      ];

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedStageItemDetailsLoaded({ items: newItems })
      );

      expect(result.assemblyItems[0].priceQuantity).toBe(5);
      expect(result.assemblyItems[0].laborQuantity).toBe(3);
    });

    it('should set assemblyType based on items calculationBase', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        assemblyItems: [],
        stageHeaders: {},
      };
      const newItems = [
        <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 1, itemDescription: 'X' },
      ];

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyItemsAction.addedStageItemDetailsLoaded({ items: newItems })
      );

      expect(result.assemblyType).toBe(AssemblyType.Length);
    });
  });

  describe('numberOfRunsChanged', () => {
    it('should update numberOfRuns in the selected stageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedAccessories } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.numberOfRunsChanged({ numberOfRuns: 3 }));

      expect(result.selectedStageHeader.numberOfRuns).toBe(3);
    });

    it('should recalculate totalQuantity for all items using new numberOfRuns', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedAccessories } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          lengthMultiplier: 1,
          lengthAddition: 0,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 2, frequency: 1, totalQuantity: 4 },
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 3, frequency: 1, totalQuantity: 15 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.numberOfRunsChanged({ numberOfRuns: 2 }));

      // count: 2, quantity: 2, frequency: 1, numberOfRuns: 2 => 2 * 2 * 2 = 8
      expect(result.assemblyItems[0].totalQuantity).toBe(8);
      // length: 5, quantity: 3, frequency: 1, numberOfRuns: 2 => 5 * 3 * 2 = 30
      expect(result.assemblyItems[1].totalQuantity).toBe(30);
    });

    it('should keep selectedStageHeader as undefined when it is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedAccessories } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.numberOfRunsChanged({ numberOfRuns: 2 }));

      expect(result.selectedStageHeader).toBeUndefined();
    });

    it('should use 1 as safe frequency when item frequency is 0', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedAccessories } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 0,
          numberOfRuns: 2,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Count, quantity: 4, frequency: 0, totalQuantity: 0 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.numberOfRunsChanged({ numberOfRuns: 2 }));

      // safeFrequency = 1 (since 0 is not > 0), ratio = 4/1 = 4, count: 2, runs: 2, total = 2 * 4 * 2 = 16
      expect(result.assemblyItems[0].totalQuantity).toBe(16);
    });

    it('should use wiring header lengthMultiplier and lengthAddition when assemblyCategory is SpecializedWiring', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 1,
          length: 4,
          numberOfRuns: 1,
          lengthMultiplier: 3,
          lengthAddition: 5,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.Length,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 2, frequency: 1, totalQuantity: 0 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.numberOfRunsChanged({ numberOfRuns: 2 }));

      // Wiring branch should use header values: (4 + 5) * 2 * 2 * 3 = 108
      expect(result.assemblyItems[0].totalQuantity).toBe(108);
    });
  });

  describe('lengthMultiplierChanged', () => {
    it('should update lengthMultiplier in selected stageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          lengthMultiplier: 1,
          lengthAddition: 0,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 3 }));

      expect(result.selectedStageHeader.lengthMultiplier).toBe(3);
    });

    it('should keep selected stage header as undefined if is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 3 }));

      expect(result.selectedStageHeader).toBeUndefined();
    });

    it('should recalculate totalQuantity for length-based items using new lengthMultiplier', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          lengthMultiplier: 1,
          lengthAddition: 0,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 2, frequency: 1, totalQuantity: 10 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 3 }));

      // (length + lengthAddition) * ratio * parallelRuns * lengthMultiplier = (5 + 0) * 2 * 1 * 3 = 30
      expect(result.assemblyItems[0].totalQuantity).toBe(30);
    });

    it('should default invalid lengthMultiplier to 1 in total quantity calculation', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 1,
          length: 4,
          numberOfRuns: 2,
          lengthMultiplier: 1,
          lengthAddition: 5,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.Length,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 2, frequency: 1, totalQuantity: 0 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 0 }));

      // safe multiplier = 1 => (4 + 5) * 2 * 2 * 1 = 36
      expect(result.assemblyItems[0].totalQuantity).toBe(36);
    });
  });

  describe('lengthAdditionChanged', () => {
    it('should update lengthAddition in selected stageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          lengthMultiplier: 1,
          lengthAddition: 0,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthAdditionChanged({ lengthAddition: 10 }));

      expect(result.selectedStageHeader.lengthAddition).toBe(10);
    });

    it('should keep selected stage header as undefined if is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthAdditionChanged({ lengthAddition: 10 }));

      expect(result.selectedStageHeader).toBeUndefined();
    });

    it('should recalculate totalQuantity for length-based items using new lengthAddition', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedWiring } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 1,
          lengthMultiplier: 1,
          lengthAddition: 0,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 2, frequency: 1, totalQuantity: 10 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.lengthAdditionChanged({ lengthAddition: 10 }));

      // (length + lengthAddition) * ratio * parallelRuns * lengthMultiplier = (5 + 10) * 2 * 1 * 1 = 30
      expect(result.assemblyItems[0].totalQuantity).toBe(30);
    });

    it('should default invalid lengthAddition to 0 in total quantity calculation', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 1,
          length: 4,
          numberOfRuns: 2,
          lengthMultiplier: 3,
          lengthAddition: 15,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.Length,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          <AssemblyItem>{ calculationBase: CalculationBaseType.Length, quantity: 2, frequency: 1, totalQuantity: 0 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.lengthAdditionChanged({ lengthAddition: -1 as any })
      );

      // safe addition = 0 => (4 + 0) * 2 * 2 * 3 = 48
      expect(result.assemblyItems[0].totalQuantity).toBe(48);
    });
  });

  describe('stageItemAddedToPreview', () => {
    describe('when in stage context (selectedStageHeader is set)', () => {
      it('should mark the current stage header as committed ', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          selectedStageItem: { id: 'stage-item-1', category: AssemblyCategory.SpecializedAccessories } as any,
          selectedStageHeader: {
            headerKey: 'header-key-1',
            assemblyHeaderId: 'stage-item-1',
            description: 'A',
            count: 2,
            length: 5,
            numberOfRuns: 1,
            category: AssemblyCategory.SpecializedAccessories,
            assemblyType: AssemblyType.Count,
            totalPrice: 100,
            totalLabor: 50,
            isEditing: true,
            metadata: {
              createdDate: new Date(),
            },
          },
          assemblyItems: [],
        };

        const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

        expect(result.stageHeaders[AssemblyCategory.SpecializedAccessories][0].headerKey).toBe('header-key-1');
        expect(result.stageHeaders[AssemblyCategory.SpecializedAccessories][0].isEditing).toBe(false);
      });

      it('should clear selectedStageItem, selectedStageHeader, assemblyCount, assemblyLength', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          selectedStageItem: { id: 'stage-item-1' } as any,
          selectedStageHeader: {
            headerKey: 'header-key-1',
            assemblyHeaderId: 'stage-item-1',
            description: 'A',
            count: 3,
            length: 5,
            numberOfRuns: 1,
            category: AssemblyCategory.SpecializedAccessories,
            assemblyType: AssemblyType.Count,
            totalPrice: 100,
            totalLabor: 50,
            isEditing: true,
            metadata: {
              createdDate: new Date(),
            },
          },
          assemblyCount: 3,
          assemblyLength: 5,
          assemblyItems: [],
        };

        const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

        expect(result.selectedStageItem).toBeUndefined();
        expect(result.selectedStageHeader).toBeUndefined();
        expect(result.assemblyCount).toBeUndefined();
        expect(result.assemblyLength).toBeUndefined();
      });

      it('should sum previewTotalPrice and previewTotalLabor from all committed headers', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          selectedStageItem: { id: 'stage-item-1' } as any,
          selectedStageHeader: {
            headerKey: 'header-key-1',
            assemblyHeaderId: 'stage-item-1',
            description: 'A',
            count: 2,
            length: 5,
            numberOfRuns: 1,
            category: AssemblyCategory.SpecializedAccessories,
            assemblyType: AssemblyType.Count,
            totalPrice: 100,
            totalLabor: 50,
            isEditing: true,
            metadata: {
              createdDate: new Date(),
            },
          },
          assemblyItems: [],
        };

        const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

        expect(result.previewTotalPrice).toBe(100);
        expect(result.previewTotalLabor).toBe(50);
      });
    });

    describe('when adding base assembly', () => {
      it('should create a new committed header with provided totalPrice and totalLabor', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyCategory: AssemblyCategory.SpecializedBase,
          specializedAssemblyDescription: 'My Base Assembly',
          assemblyItems: [],
          selectedStageHeader: {
            headerKey: 'base-header-1',
            assemblyHeaderId: 'base-item-1',
            description: 'My Base Assembly',
            count: 0,
            length: 0,
            numberOfRuns: 1,
            category: AssemblyCategory.SpecializedBase,
            assemblyType: AssemblyType.Count,
            totalPrice: 200,
            totalLabor: 80,
            isEditing: true,
            metadata: {
              createdDate: new Date(),
            },
          },
        };

        const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

        const headers = result.stageHeaders[AssemblyCategory.SpecializedBase];
        expect(headers).toHaveLength(1);
        expect(headers[0].assemblyHeaderId).toBe('base-item-1');
        expect(headers[0].isEditing).toBe(false);
        expect(headers[0].totalPrice).toBe(200);
        expect(headers[0].totalLabor).toBe(80);
      });

      it('should set previewTotalPrice and previewTotalLabor from new header', () => {
        const testState: AssemblyTakeoffState = {
          ...state,
          assemblyCategory: AssemblyCategory.SpecializedBase,
          assemblyItems: [],
          selectedStageHeader: {
            headerKey: 'base-header-1',
            assemblyHeaderId: 'base-item-1',
            description: 'My Base Assembly',
            count: 0,
            length: 0,
            numberOfRuns: 1,
            category: AssemblyCategory.SpecializedBase,
            assemblyType: AssemblyType.Count,
            totalPrice: 200,
            totalLabor: 80,
            isEditing: true,
            metadata: {
              createdDate: new Date(),
            },
          },
        };

        const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

        expect(result.previewTotalPrice).toBe(200);
        expect(result.previewTotalLabor).toBe(80);
      });
    });

    it('should append current assemblyItems to previewItems and clear assemblyItems', () => {
      const existing = [<AssemblyItem>{ assemblyItemId: 'prev-1', quantity: 1, frequency: 1, totalQuantity: 1 }];
      const current = [<AssemblyItem>{ assemblyItemId: 'new-1', quantity: 1, frequency: 1, totalQuantity: 1 }];
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 0,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        previewItems: existing,
        assemblyItems: current,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      expect(result.previewItems).toHaveLength(2);
      expect(result.assemblyItems).toEqual([]);
    });

    it('should preserve order: existing preview items before newly committed items', () => {
      const existing = [{ assemblyItemId: 'prev-1', quantity: 1, frequency: 1, totalQuantity: 1 } as AssemblyItem];
      const current = [{ assemblyItemId: 'new-1', quantity: 1, frequency: 1, totalQuantity: 1 } as AssemblyItem];
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 5,
          numberOfRuns: 3,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        previewItems: existing as any,
        assemblyItems: current,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      expect(result.previewItems.map((item) => item.assemblyItemId)).toEqual(['prev-1', 'new-1']);
    });

    it('should handle undefined assemblyItems without error', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 0,
          length: 0,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: undefined,
        previewItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      expect(result.previewItems).toEqual([]);
      expect(result.assemblyItems).toEqual([]);
    });

    it('should set preview items with category, count, length, lengthAddition, and parallelRuns for SpecializedBase', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedBase,
        selectedStageItem: { id: 'base-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'base-item-1',
          description: 'Base',
          count: 3,
          length: 10,
          lengthAddition: 10,
          numberOfRuns: 4,
          category: AssemblyCategory.SpecializedBase,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          {
            assemblyItemId: 'item-1',
            quantity: 1,
            frequency: 1,
            totalQuantity: 1,
            calculationBase: CalculationBaseType.Count,
          } as AssemblyItem,
          {
            assemblyItemId: 'item-2',
            quantity: 1,
            frequency: 1,
            totalQuantity: 1,
            calculationBase: CalculationBaseType.Length,
          } as AssemblyItem,
          {
            assemblyItemId: 'item-3',
            quantity: 1,
            frequency: 1,
            totalQuantity: 1,
            calculationBase: CalculationBaseType.Absolute,
          } as AssemblyItem,
        ],
        previewItems: [],
        assemblyCount: 3,
        assemblyLength: 10,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      result.previewItems.forEach((item) => {
        expect(item.assemblyCategory).toBe(AssemblyCategory.SpecializedBase);
        expect(item.parallelRuns).toBe(4);
        expect(item.runsToFill).toBeUndefined();
        expect(item.lengthMultiplier).toBeUndefined();
        expect(item.lengthAddition).toBeUndefined();
      });

      const countItem = result.previewItems[0];
      expect(countItem.count).toBe(3);
      expect(countItem.length).toBeUndefined();

      const lengthItem = result.previewItems[1];
      expect(lengthItem.count).toBeUndefined();
      expect(lengthItem.length).toBe(10);

      const absoluteItem = result.previewItems[2];
      expect(absoluteItem.count).toBe(1);
      expect(absoluteItem.length).toBeUndefined();
    });

    it('should set preview items with category, count, length, lengthAddition, and runsToFill for non-Base categories', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 6,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'Acc',
          count: 6,
          length: 12,
          lengthAddition: 12,
          lengthMultiplier: 1,
          numberOfRuns: 2,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.LengthAndCount,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [
          {
            assemblyItemId: 'item-1',
            quantity: 1,
            frequency: 1,
            totalQuantity: 1,
            calculationBase: CalculationBaseType.Count,
          } as AssemblyItem,
          {
            assemblyItemId: 'item-2',
            quantity: 2,
            frequency: 1,
            totalQuantity: 2,
            calculationBase: CalculationBaseType.Length,
          } as AssemblyItem,
          {
            assemblyItemId: 'item-3',
            quantity: 2,
            frequency: 1,
            totalQuantity: 2,
            calculationBase: CalculationBaseType.Absolute,
          } as AssemblyItem,
        ],
        previewItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      expect(result.previewItems).toHaveLength(3);
      result.previewItems.forEach((item) => {
        expect(item.assemblyCategory).toBe(AssemblyCategory.SpecializedWiring);
        expect(item.runsToFill).toBe(2);
        expect(item.parallelRuns).toBeUndefined();
        expect(item.lengthMultiplier).toBe(1);
        expect(item.lengthAddition).toBe(12);
      });

      const countItem = result.previewItems[0];
      expect(countItem.count).toBe(6);
      expect(countItem.length).toBeUndefined();

      const lengthItem = result.previewItems[1];
      expect(lengthItem.count).toBeUndefined();
      expect(lengthItem.length).toBe(12);

      const absoluteItem = result.previewItems[2];
      expect(absoluteItem.count).toBe(1);
      expect(absoluteItem.length).toBeUndefined();
    });

    it('should fallback runsToFill to numberOfRuns in state when header numberOfRuns is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedWiring,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'Wire',
          count: 1,
          length: 0,
          numberOfRuns: 3,
          category: AssemblyCategory.SpecializedWiring,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyItems: [{ assemblyItemId: 'item-1', quantity: 1, frequency: 1, totalQuantity: 1 } as AssemblyItem],
        previewItems: [],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.stageItemAddedToPreview());

      expect(result.previewItems[0].runsToFill).toBe(3);
      expect(result.previewItems[0].lengthMultiplier).toBeUndefined();
      expect(result.previewItems[0].lengthAddition).toBeUndefined();
    });
  });

  describe('stagePriceAndLaborCalculated', () => {
    it('should update totalPrice and totalLabor on the selected stage header', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 2,
          length: 0,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.stagePriceAndLaborCalculated({ totalPrice: 250, totalLabor: 100 })
      );

      expect(result.selectedStageHeader.totalPrice).toBe(250);
      expect(result.selectedStageHeader.totalLabor).toBe(100);
    });

    it('should keep selectedStageHeader undefined when no selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageHeader: undefined,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyAction.stagePriceAndLaborCalculated({ totalPrice: 250, totalLabor: 100 })
      );

      expect(result.selectedStageHeader).toBeUndefined();
    });
  });

  describe('specializedStageItemDeselected', () => {
    it('should clear selectedStageItem, assemblyType, assemblyCount, assemblyLength, assemblyItems, selectedStageHeader', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: {
          headerKey: 'header-key-1',
          assemblyHeaderId: 'stage-item-1',
          description: 'A',
          count: 3,
          length: 7,
          numberOfRuns: 1,
          category: AssemblyCategory.SpecializedAccessories,
          assemblyType: AssemblyType.Count,
          totalPrice: 0,
          totalLabor: 0,
          isEditing: true,
          metadata: {
            createdDate: new Date(),
          },
        },
        assemblyCount: 3,
        assemblyLength: 7,
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'item-1' }],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageItem).toBeUndefined();
      expect(result.selectedStageHeader).toBeUndefined();
      expect(result.assemblyCount).toBeUndefined();
      expect(result.assemblyLength).toBeUndefined();
      expect(result.assemblyItems).toEqual([]);
      expect(result.assemblyType).toBeUndefined();
    });

    it('should select parent list item when deselecting child item with listId', () => {
      const parentListId = 'parent-list-1';
      const parentListItem = {
        id: parentListId,
        contentType: SpecializedItemContentType.List,
        description: 'Parent List',
        category: AssemblyCategory.SpecializedWiring,
      } as any;
      const childItem = {
        id: 'child-item-1',
        contentType: SpecializedItemContentType.Item,
        description: 'Child Item',
        category: AssemblyCategory.SpecializedWiring,
        listId: parentListId,
      } as any;

      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: childItem,
        specializedItems: [parentListItem, childItem],
        assemblyItems: [<AssemblyItem>{ assemblyItemId: 'item-1' }],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageItem).toEqual(parentListItem);
      expect(result.assemblyItems).toEqual([]);
    });

    it('should set selectedStageHeader with the base header when assembly category is SpecializedBase', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'base-header-1',
              assemblyHeaderId: 'base-item-1',
              description: 'Base Header',
              AssemblyCategory: AssemblyCategory.SpecializedBase,
            },
          ] as any,
        },
        assemblyCategory: AssemblyCategory.SpecializedBase,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageHeader.headerKey).toBe('base-header-1');
    });

    it('should set assemblyType, assemblyCount, assemblyLength with the values from the base header when assembly category is SpecializedBase', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
        assemblyCount: undefined,
        assemblyLength: undefined,
        assemblyType: undefined,
        stageHeaders: {
          [AssemblyCategory.SpecializedBase]: [
            {
              headerKey: 'base-header-1',
              assemblyHeaderId: 'base-item-1',
              description: 'Base Header',
              AssemblyCategory: AssemblyCategory.SpecializedBase,
              assemblyType: AssemblyType.Count,
              count: 5,
              length: 10,
            },
          ] as any,
        },
        assemblyCategory: AssemblyCategory.SpecializedBase,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.assemblyType).toBe(AssemblyType.Count);
      expect(result.assemblyCount).toBe(5);
      expect(result.assemblyLength).toBe(10);
    });

    it('should set assemblyItems with the preview items from specialized base header when assembly category is SpecializedBase', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        selectedStageItem: { id: 'stage-item-1' } as any,
        selectedStageHeader: undefined,
        assemblyItems: [],
        previewItems: [
          {
            assemblyItemId: 'item-1',
            quantity: 1,
            frequency: 1,
            totalQuantity: 1,
            assemblyCategory: AssemblyCategory.SpecializedBase,
          } as SpecializedPreviewAssemblyItem,
        ],
        assemblyCategory: AssemblyCategory.SpecializedBase,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.assemblyItems[0].assemblyItemId).toEqual('item-1');
    });
  });

  describe('specializedStageItemsLoaded with merging', () => {
    it('should replace items when append=false', () => {
      const existingState = {
        ...state,
        specializedItems: [
          {
            id: 'old-1',
            contentType: SpecializedItemContentType.Item,
            description: 'Old Item',
            category: AssemblyCategory.SpecializedAccessories,
            listId: undefined,
          },
        ] as any,
      };

      const newItems = [
        {
          id: 'new-1',
          contentType: SpecializedItemContentType.Item,
          description: 'New Item',
          category: AssemblyCategory.SpecializedWiring,
          listId: undefined,
        },
      ] as any;

      const result = assemblyTakeoffReducer(
        existingState,
        AssemblyAction.specializedStageItemsLoaded({ items: newItems, append: false })
      );

      expect(result.specializedItems).toEqual(newItems);
      expect(result.specializedItems).not.toContainEqual(expect.objectContaining({ id: 'old-1' }));
    });

    it('should merge items when append=true', () => {
      const existingState = {
        ...state,
        specializedItems: [
          {
            id: 'existing-1',
            contentType: SpecializedItemContentType.Item,
            description: 'Existing Item',
            category: AssemblyCategory.SpecializedWiring,
            listId: 'parent-1',
          },
        ] as any,
      };

      const newItems = [
        {
          id: 'new-1',
          contentType: SpecializedItemContentType.List,
          description: 'New List',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-1',
        },
      ] as any;

      const result = assemblyTakeoffReducer(
        existingState,
        AssemblyAction.specializedStageItemsLoaded({ items: newItems, append: true, listId: 'parent-1' })
      );

      expect(result.specializedItems.length).toBe(2);
      expect(result.specializedItems).toContainEqual(expect.objectContaining({ id: 'existing-1' }));
      expect(result.specializedItems).toContainEqual(expect.objectContaining({ id: 'new-1' }));
    });

    it('should update duplicate items when merging', () => {
      const existingState = {
        ...state,
        specializedItems: [
          {
            id: 'item-1',
            contentType: SpecializedItemContentType.Item,
            description: 'Old Description',
            category: AssemblyCategory.SpecializedWiring,
            listId: 'parent-1',
          },
        ] as any,
      };

      const updatedItems = [
        {
          id: 'item-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Updated Description',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-1',
        },
      ] as any;

      const result = assemblyTakeoffReducer(
        existingState,
        AssemblyAction.specializedStageItemsLoaded({ items: updatedItems, append: true, listId: 'parent-1' })
      );

      expect(result.specializedItems.length).toBe(1);
      expect(result.specializedItems[0].description).toBe('Updated Description');
    });
  });

  describe('specializedStageItemDeselected with parent navigation', () => {
    it('should reset selected stage item when no parent list exists', () => {
      const testState = {
        ...state,
        selectedStageItem: {
          id: 'item-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Some Item',
          category: AssemblyCategory.SpecializedWiring,
        } as any,
        selectedStageHeaderKey: 'header-1',
        stageHeaders: {
          [AssemblyCategory.SpecializedWiring]: [{ headerKey: 'header-1', description: 'Header 1' } as any],
        },
        assemblyItems: [{ id: 'item' } as any],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageItem).toBeUndefined();
      expect(result.assemblyItems).toEqual([]);
      expect(result.selectedStageHeader).toBeUndefined();
    });

    it('should navigate to parent list when deselecting from child list', () => {
      const parentListItem = {
        id: 'parent-list',
        contentType: SpecializedItemContentType.List,
        description: 'Parent List',
        category: AssemblyCategory.SpecializedWiring,
      } as any;

      const testState = {
        ...state,
        selectedStageItem: {
          id: 'child-item',
          contentType: SpecializedItemContentType.Item,
          description: 'Child Item',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-list',
        } as any,
        specializedItems: [parentListItem],
        selectedStageHeaderKey: 'header-1',
        stageHeaders: {
          [AssemblyCategory.SpecializedWiring]: [{ headerKey: 'header-1', description: 'Header 1' } as any],
        },
        assemblyItems: [{ id: 'item' } as any],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageItem).toEqual(parentListItem);
      expect(result.assemblyItems).toEqual([]);
      expect(result.selectedStageHeader).toBeUndefined();
    });

    it('should not find parent list if it no longer exists in specializedItems', () => {
      const testState = {
        ...state,
        selectedStageItem: {
          id: 'child-item',
          contentType: SpecializedItemContentType.Item,
          description: 'Child Item',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-list',
        } as any,
        specializedItems: [],
        selectedStageHeader: { headerKey: 'header-1', description: 'Header 1' } as any,
        stageHeaders: {
          [AssemblyCategory.SpecializedWiring]: [{ headerKey: 'header-1', description: 'Header 1' } as any],
        },
        assemblyItems: [{ id: 'item' } as any],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyAction.specializedStageItemDeselected());

      expect(result.selectedStageItem).toBeUndefined();
      expect(result.assemblyItems).toEqual([]);
    });
  });
});
