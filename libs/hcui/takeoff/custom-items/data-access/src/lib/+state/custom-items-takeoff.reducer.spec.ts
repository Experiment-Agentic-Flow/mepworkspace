import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as TakeoffPanelAction from '@hcworkspace/hcui/takeoff/shared/data-access';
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
        expect(result.contentSize).toEqual('1x2x3');
        expect(result.isDisplayTakeoffCustomItemPanel).toEqual(true);
      });
    });
  });

  describe('createCustomItem', () => {
    it('should set the catalog  Custom  and isDisplayCreateCustomItemPanel on true', () => {
      const result = customItemsTakeoffReducer(state, CustomItemsTakeoffAction.createCustomItem());

      expect(result.contentCatalog).toEqual('Custom');
      expect(result.isDisplayCreateCustomItemPanel).toEqual(true);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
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

  describe('updateSizeDimensions', () => {
    it('should set the size dimensions', () => {
      const sizeDimensions : string[]= ['12\'','2','dim']
      const result = customItemsTakeoffReducer(state, CustomItemsTakeoffAction.updateSizeDimensions({sizeDimensions}));

      expect(result.sizeDimensions).toEqual(sizeDimensions);
    });

    [
      { sizeDimensions: undefined, expectedResult: undefined },
      { sizeDimensions: [], expectedResult: '' },
      { sizeDimensions: ["12'"], expectedResult: "12'" },
      { sizeDimensions: ["12'", '2'], expectedResult: "12'x2" },
      { sizeDimensions: ["12'", '2', 'dim'], expectedResult: "12'x2xdim" },
    ].forEach(({ sizeDimensions, expectedResult }) => {
      it('should set the content size string', () => {
        const result = customItemsTakeoffReducer( state, CustomItemsTakeoffAction.updateSizeDimensions({ sizeDimensions }));

        expect(result.contentSize).toEqual(expectedResult);
      });
    });
  });

});
