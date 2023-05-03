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

  describe('customItemSelected', () => {
    it('should set the catalog the selectedCustomItem being taken off', () => {
      const estimateLineItem = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
      } as EstimateLineItem;

      const result = customItemsTakeoffReducer(
        state,
        CustomItemsTakeoffAction.customItemSelected({ content: estimateLineItem })
      );

      expect(result.selectedCustomItem).toEqual(estimateLineItem);
    });
  });
});
