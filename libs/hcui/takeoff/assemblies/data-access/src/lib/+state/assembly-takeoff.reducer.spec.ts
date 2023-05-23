import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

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
    it('should set the catalog the current content being taken off originates from', () => {
      const contentCatalog = 'catalog';
      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.contentSelected({ catalog: contentCatalog, itemId: '' })
      );

      expect(result.contentCatalog).toEqual(contentCatalog);
    });
  });

  describe('assemblyDetailsLoaded', () => {
    it('should set the assembly type', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.assemblyDetailsLoaded({ details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: <any>[] } })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should hydrate the assembly items with default values for totalQuantity, priceQuantity, laborQuantity', () => {
      const items = <any>[
        {}
      ];

      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.assemblyDetailsLoaded({ details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: items } })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
      expect(result.assemblyItems[0]).toEqual(jasmine.objectContaining({ totalQuantity: 0, priceQuantity: 1, laborQuantity: 1 }));
    });
  });

  describe('assemblyCountChanged', () => {
    it('should set assemblyItems with AssemblyType count totalQuantity field based on count', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any> { measureType: ItemMeasureType.Count, quantity: 1 },
          <any> { measureType: ItemMeasureType.Count, quantity: 2 },
          <any> { measureType: ItemMeasureType.Length, quantity: 3 },
          <any> { measureType: ItemMeasureType.Length, quantity: 4 },
        ]
      }

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyCountChanged({ count: 8 })
      );
      expect(result.assemblyItems).toEqual([
        <any> { measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 8 },
        <any> { measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 16 },
        <any> { measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 0 },
        <any> { measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 0 },
      ]);
    });
  });

  describe('assemblyLengthChanged', () => {
    it('should set assemblyItems with AssemblyType length totalQuantity field based on length', () => {
      const testState: AssemblyTakeoffState = {
        ...state,
        assemblyItems: [
          <any> { measureType: ItemMeasureType.Count, quantity: 1 },
          <any> { measureType: ItemMeasureType.Count, quantity: 2 },
          <any> { measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1 },
          <any> { measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2 },
        ]
      }

      const result = assemblyTakeoffReducer(
        testState,
        AssemblyTakeoffAction.assemblyLengthChanged({ length: 1.5 })
      );
      expect(result.assemblyItems).toEqual([
        <any> { measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 0 },
        <any> { measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 0 },
        <any> { measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 4.5, assemblyItemFrequency: 1 },
        <any> { measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 3, assemblyItemFrequency: 2 },
      ]);
    });
  });
  // describe('assemblyQuantityChanged', () => {
  //   it('should set assemblyItems totalQuantity field based on assemblyType', () => {
  //     const testState: AssemblyTakeoffState = {
  //       ...state,
  //       assemblyItems: [
  //         <any> { measureType: ItemMeasureType.Count, quantity: 1 },
  //         <any> { measureType: ItemMeasureType.Count, quantity: 2 },
  //         <any> { measureType: ItemMeasureType.Length, quantity: 3, assemblyItemFrequency: 1 },
  //         <any> { measureType: ItemMeasureType.Length, quantity: 4, assemblyItemFrequency: 2 },
  //       ]
  //     }

  //     const result = assemblyTakeoffReducer(
  //       testState,
  //       AssemblyTakeoffAction.assemblyQuantityChanged({ count: 8, length: 1.5 })
  //     );
  //     expect(result.assemblyItems).toEqual([
  //       <any> { measureType: ItemMeasureType.Count, quantity: 1, totalQuantity: 8 },
  //       <any> { measureType: ItemMeasureType.Count, quantity: 2, totalQuantity: 16 },
  //       <any> { measureType: ItemMeasureType.Length, quantity: 3, totalQuantity: 4.5, assemblyItemFrequency: 1 },
  //       <any> { measureType: ItemMeasureType.Length, quantity: 4, totalQuantity: 3, assemblyItemFrequency: 2 },
  //     ]);
  //   }); 

  //   it('should default pass through item if an assemblyItem has no measureType', () => {
  //     const testState: AssemblyTakeoffState = {
  //       ...state,
  //       assemblyItems: [
  //         <any> { quantity: 2 },
  //         <any> { quantity: 1, totalQuantity: 8 },
  //       ]
  //     }

  //     const result = assemblyTakeoffReducer(
  //       testState,
  //       AssemblyTakeoffAction.assemblyQuantityChanged({ count: 8, length: 1.5 })
  //     );
  //     expect(result.assemblyItems).toEqual([
  //       <any> { quantity: 2, totalQuantity: 0 },
  //       <any> { quantity: 1, totalQuantity: 8 },
  //     ]);
  //   }); 

  //   it('should work with empty items assemblyItems totalQuantity field based on assemblyType', () => {
  //     const testState: AssemblyTakeoffState = {
  //       ...state,
  //       assemblyItems: []
  //     }

  //     const result = assemblyTakeoffReducer(
  //       testState,
  //       AssemblyTakeoffAction.assemblyQuantityChanged({ count: 8, length: 1.5 }) 
  //     );
  //     expect(result.assemblyItems).toEqual([]);
  //   }); 
  // });
});
