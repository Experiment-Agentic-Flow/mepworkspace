import * as SharedTakeoffAction from '../shared-takeoff.actions';
import { TakeoffDetailState, initialDetailState, takeoffDetailReducer } from './takeoff-detail.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('TakeoffDetailReducer', () => {
  let state: TakeoffDetailState;

  beforeEach(() => {
    state = cloneDeep(initialDetailState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffDetailReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffContentLoading', () => {
    it('should set the catalog from where the content originates and the itemId', () => {
      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.takeoffContentLoading({ catalog: 'catalog', itemId: 'item-id' })
      );

      expect(result.catalog).toBe('catalog');
      expect(result.itemId).toBe('item-id');
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should set the content details', () => {
      const loadedDetails = {
        catalog: 'catalog',
        description: 'description',
        itemId: 'item-id',
        catalogNumber: 'catalog-number',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
      } as any;

      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: loadedDetails,
        })
      );

      expect(result).toEqual(jasmine.objectContaining(loadedDetails));
    });
  });

  describe('updateTakeoffDescription', () => {
    it('should set the description', () => {
      const description = 'desc';

      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.updateTakeoffDescription({
          description: description,
        })
      );

      expect(result.description).toEqual(description);
    });
  });

  describe('updateTakeoffCatalogNumber', () => {
    it('should set the catalog number', () => {
      const catalogNumber = '34234';

      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.updateTakeoffCatalogNumber({
          catalogNumber: catalogNumber,
        })
      );

      expect(result.catalogNumber).toEqual(catalogNumber);
    });
  });

  describe('updateTakeoffItemType', () => {
    it('should set the item type', () => {
      const itemType = 'itemType';

      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.updateTakeoffItemType({
          itemType: itemType,
        })
      );

      expect(result.itemType).toEqual(itemType);
    });
  });

  describe('updateTakeoffManufacturer', () => {
    it('should set the manufacturer', () => {
      const manufacturer = 'manufacturer';

      const result = takeoffDetailReducer(
        state,
        SharedTakeoffAction.updateTakeoffManufacturer({
          manufacturer: manufacturer,
        })
      );
      expect(result.manufacturer).toEqual(manufacturer);
    });
  });
});
