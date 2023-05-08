import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffState, customItemsTakeoffReducer, initialState } from './custom-items-takeoff.reducer';

describe('CustomItemsTakeoffReducer', () => {
  let state: CustomItemsTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = customItemsTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    [ItemMeasureType.Count, ItemMeasureType.Length].forEach( itemMeasurementType => {
      it('should set the catalog from the current content being taken off', () => {
        const content = {
          catalog: Catalog.Custom,
          itemId: 'itemId',
          catalogNumber: 'cat-no',
          itemDescription: 'assembly',
          measureType: itemMeasurementType,
          manufacturer: 'Trimble',
        } as EstimateLineItem;
  
        const result = customItemsTakeoffReducer(state, CustomItemsTakeoffAction.contentSelected({ content }));
  
        expect(result.contentCatalog).toEqual(Catalog.Custom);
        expect(result.measureType).toEqual(itemMeasurementType);
      });      
    })

  });
});
