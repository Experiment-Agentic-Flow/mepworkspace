import { Action } from '@ngrx/store';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffState, customItemsTakeoffReducer, initialState } from './custom-items-takeoff.reducer';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import * as TakeoffPanelAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import cloneDeep from 'lodash/cloneDeep';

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
    [ItemMeasureType.Count, ItemMeasureType.Length].forEach((itemMeasurementType) => {
      it('should set the catalog and sizeString from the current content being taken off and isDisplayTakeoffCustomItemPanel on true', () => {
        const content = {
          catalog: Catalog.Custom,
          itemId: 'itemId',
          catalogNumber: 'cat-no',
          itemDescription: 'assembly',
          measureType: itemMeasurementType,
          manufacturer: 'Trimble',
          sizeString: '1x2x3',
      } as EstimateLineItem;

        const result = customItemsTakeoffReducer(state, CustomItemsTakeoffAction.contentSelected({ content }));

        expect(result.contentCatalog).toEqual(Catalog.Custom);
        expect(result.measureType).toEqual(itemMeasurementType);
        expect(result.contentSize).toEqual('1x2x3');
        expect(result.isDisplayTakeoffCustomItemPanel).toEqual(true);
      });
    });
  });
  describe('createCustomItem', () => {
    it('should set the catalog  Custom  and isDisplayCreateCustomItemPanel on true', () => {
      const content = {
        catalog: Catalog.Custom,
      } as EstimateLineItem;

      const result = customItemsTakeoffReducer(state, CustomItemsTakeoffAction.createCustomItem({ content }));

      expect(result.contentCatalog).toEqual('Custom');
      expect(result.isDisplayCreateCustomItemPanel).toEqual(true);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(state, TakeoffPanelAction.takeoffPanelCancelled());

      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(state, TakeoffPanelAction.takeoffPanelClosed());

      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });
});
