import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyTakeoffReducer', () => {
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
    [AssemblyTakeoffAction.contentSelected, AssemblyTakeoffAction.takeoffAssemblyContent].forEach((testCaseAction) => {
      it('should set the catalog the current content being taken off originates from', () => {
        const contentCatalog = 'catalog';
        const result = assemblyTakeoffReducer(state, testCaseAction({ catalog: contentCatalog, itemId: '' }));

        expect(result.contentCatalog).toEqual(contentCatalog);
      });
    });
  });

  describe('assemblyDetailsLoaded', () => {
    it('should set the assembly type', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: <any>[] },
        })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should hydrate the assembly items with default values for totalQuantity, priceQuantity, laborQuantity', () => {
      const items = <any>[{}];

      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: items },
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
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: items },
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
  });

  describe('assemblyCountChanged', () => {
    it('should set assemblyItems with AssemblyType count totalQuantity field based on count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyCountChanged({ count: 8 }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 8, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 16, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 0, assemblyItemFrequency: 1 },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set assemblyItems with AssemblyType count totalQuantity to zero when count is zeroed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 8, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 16, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 3, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 4, assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyCountChanged({ count: 0 }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 3, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 4, assemblyItemFrequency: 1 },
      ]);
    });

    it('should set assemblyItems with AssemblyType count totalQuantity to zero when count is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 8, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 16, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 3, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 4, assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyCountChanged({ count: undefined }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 3, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 4, assemblyItemFrequency: 1 },
      ]);
    });

  });

  describe('assemblyLengthChanged', () => {
    it('should set assemblyItems with AssemblyType length totalQuantity field based on length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyLengthChanged({ length: 1.5 }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 4.5, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 3, assemblyItemFrequency: 2 },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Assemblies);
    });

    it('should set assemblyItems with AssemblyType length totalQuantity to zero when length is zeroed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 1, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 2, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 4.5, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 3, assemblyItemFrequency: 2 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyLengthChanged({ length: 0 }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 1, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 2, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 0, assemblyItemFrequency: 2 },
      ]);
    });

    it('should set assemblyItems with AssemblyType length totalQuantity to zero when length is undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 1, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 2, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 4.5, assemblyItemFrequency: 1 },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 3, assemblyItemFrequency: 2 },
        ],
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyLengthChanged({ length: undefined }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 1, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 2, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 0, assemblyItemFrequency: 1 },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 0, assemblyItemFrequency: 2 },
      ]);
    });

  });

  describe('assemblyItemHowManyChanged', () => {
    it('should update matching assembly count items when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1', assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 8,
          assemblyItemFrequency: 1,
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
          <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1', assemblyItemFrequency: 4 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 8,
          itemId: '1',
          assemblyItemFrequency: 4,
          totalQuantity: 4,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should not set assembly item details if the itemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyCount: 1,
        assemblyItems: [<any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1' }],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '2', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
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
          <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1', assemblyItemFrequency: 4 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 8,
          itemId: '1',
          assemblyItemFrequency: 4,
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
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1', assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 0,
          assemblyItemFrequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
    });

    it('should change catalog from Assemblies to Custom when how many (count) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyCount: 1,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1', assemblyItemFrequency: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1', count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 8,
          itemId: '1',
          totalQuantity: 8,
          assemblyItemFrequency: 1,
          quantityManuallyChanged: true,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });

  describe('assemblyItemFrequencyChanged', () => {
    it('should update matching assembly length items when how often (assemblyItemFrequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <any>{ itemId: '1', measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0.4,
          assemblyItemFrequencyManuallyChanged: true,
        },
      ]);
    });

    it('should update matching assembly count items when how often (assemblyItemFrequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <any>{ itemId: '1', measureType: ItemMeasureType.Count, assemblyItemFrequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1', frequency: 5 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          itemId: '1',
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 5,
          quantity: 1,
          totalQuantity: 0,
          assemblyItemFrequencyManuallyChanged: true,
        },
      ]);
    });

    it('should not set assembly item details if the itemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '2', frequency: 5 })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 1,
          itemId: '1',
          quantity: 1,
        },
      ]);
    });

    it('should update matching assembly length items when how often (assemblyItemFrequency) grid column is changed and length is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 0,
        assemblyItems: [
          <any>{ itemId: '1', measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0,
          assemblyItemFrequencyManuallyChanged: true,
        },
      ]);
    });

    it('should change catalog from Assemblies to Custom when how often (assemblyItemFrequency) grid column is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyLength: 2,
        assemblyItems: [
          <any>{ itemId: '1', measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1', frequency: 5 })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 5,
          itemId: '1',
          quantity: 1,
          totalQuantity: 0.4,
          assemblyItemFrequencyManuallyChanged: true,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });

  describe('assemblyItemMeasureTypeChanged', () => {
    it('should set assemblyItems details when the measure type is changed to count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1', measureType: ItemMeasureType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 5,
        },
      ]);
    });

    it('should set assemblyItems details when the measure type is changed to length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1', measureType: ItemMeasureType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 2,
        },
      ]);
    });

    it('should not set assembly item details if the itemId is not found', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '2', measureType: ItemMeasureType.Count })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          assemblyItemFrequency: 1,
          itemId: '1',
          quantity: 1,
        },
      ]);
    });

    it('should set assemblyItems details when the measure type is changed to count when count is zero', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 2,
        assemblyCount: 0,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1', measureType: ItemMeasureType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 1,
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
          <any>{
            measureType: ItemMeasureType.Count,
            quantity: 1,
            assemblyItemFrequency: 1,
            itemId: '1234',
            totalQuantity: 1,
          },
          <any>{
            measureType: ItemMeasureType.Length,
            quantity: 3,
            assemblyItemFrequency: 1,
            itemId: '9101112',
            totalQuantity: 6,
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1234', measureType: ItemMeasureType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 1,
          assemblyItemFrequency: 1,
          itemId: '1234',
          totalQuantity: 2,
        },
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 3,
          assemblyItemFrequency: 1,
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
          <any>{
            measureType: ItemMeasureType.Length,
            quantity: 1,
            assemblyItemFrequency: 1,
            itemId: '1234',
            totalQuantity: 2,
          },
          <any>{
            measureType: ItemMeasureType.Count,
            quantity: 3,
            assemblyItemFrequency: 1,
            itemId: '9101112',
            totalQuantity: 3,
          },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1234', measureType: ItemMeasureType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 1,
          assemblyItemFrequency: 1,
          itemId: '1234',
          totalQuantity: 1,
        },
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 3,
          assemblyItemFrequency: 1,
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
          <any>{
            measureType: ItemMeasureType.Count,
            quantity: 1,
            assemblyItemFrequency: 1,
            itemId: '1234',
            totalQuantity: 1,
          },
          <any>{
            measureType: ItemMeasureType.Count,
            quantity: 3,
            assemblyItemFrequency: 1,
            itemId: '9101112',
            totalQuantity: 3,
          },
        ],
        assemblyType: AssemblyType.Count,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '9101112', measureType: ItemMeasureType.Length })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          quantity: 1,
          assemblyItemFrequency: 1,
          itemId: '1234',
          totalQuantity: 1,
        },
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 3,
          assemblyItemFrequency: 1,
          itemId: '9101112',
          totalQuantity: 6,
        },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should change catalog from Assemblies to Custom when the measure type is changed', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyLength: 2,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, assemblyItemFrequency: 1, itemId: '1', quantity: 1 },
        ],
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1', measureType: ItemMeasureType.Count })
      );

      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Count,
          assemblyItemFrequency: 1,
          itemId: '1',
          quantity: 1,
          totalQuantity: 5,
        },
      ]);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });

  describe('assemblyItemDeleted', () => {
    it('should set remove the deleted item from the assemblyItems list', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, itemId: '5678' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyItemDeleted({ itemId: '1234' }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, itemId: '5678' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should update the assemblyType if deleted item changes the assembly list type', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyItemDeleted({ itemId: '1234' }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.Length);
    });

    it('should change catalog from Assemblies to Custom when item is deleted from the assemblyItems list', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, itemId: '5678' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(testState, AssemblyTakeoffAction.assemblyItemDeleted({ itemId: '1234' }));
      expect(result.assemblyItems).toEqual([
        <any>{ measureType: ItemMeasureType.Count, quantity: 2, itemId: '5678' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });

  describe('assemblyCustomItemAdded', () => {
    it('should add a custom item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a count item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyCustomItemAdded({
          item: <any>{
            assemblyItemFrequency: 1,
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
          quantity: 1,
          itemId: '161718',
          assemblyItemFrequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });

    it('should add custom item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a length item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyCustomItemAdded({
          item: <any>{
            assemblyItemFrequency: 1,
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
          quantity: 1,
          itemId: '161718',
          assemblyItemFrequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 10,
        },
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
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
          <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemDetailsLoaded({
          item: <any>{
            assemblyItemFrequency: 1,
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
          quantity: 1,
          itemId: '161718',
          assemblyItemFrequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });

    it('should add an assembly item and update the assemblyType if added item changes the assembly list type and update the totalQuantity if a length item', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemDetailsLoaded({
          item: <any>{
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
        })
      );
      expect(result.assemblyItems).toEqual([
        <any>{
          measureType: ItemMeasureType.Length,
          quantity: 8,
          itemId: '161718',
          assemblyItemFrequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 6,
          unitPrice: 0,
          priceQuantity: 7,
          totalQuantity: 80,
        },
        <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should add an assembly item and set values to 1 if null or undefined', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyLength: 10,
        assemblyCount: 5,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.Length,
      };

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyItemDetailsLoaded({
          item: <any>{
            assemblyItemFrequency: 1,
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
          quantity: 1,
          itemId: '161718',
          assemblyItemFrequency: 1,
          catalog: '',
          catalogNumber: '',
          laborHours: 0,
          laborQuantity: 1,
          unitPrice: 0,
          priceQuantity: 1,
          totalQuantity: 5,
        },
        <any>{ measureType: ItemMeasureType.Length, quantity: 1, itemId: '1234' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
        <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
      ]);
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('CoreTakeoffAction.descriptionUpdated', () => {
    it('should change catalog from Assemblies to Custom when description is modified', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        contentCatalog: Catalog.Assemblies,
        assemblyItems: [
          <any>{ measureType: ItemMeasureType.Count, quantity: 1, itemId: '1234' },
          <any>{ measureType: ItemMeasureType.Count, quantity: 2, itemId: '5678' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1, itemId: '9101112' },
          <any>{ measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2, itemId: '131415' },
        ],
        assemblyType: AssemblyType.LengthAndCount,
      };

      const result = assemblyTakeoffReducer(
        testState,
        CoreTakeoffAction.descriptionUpdated({ description: 'test' })
      );

      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });
});
