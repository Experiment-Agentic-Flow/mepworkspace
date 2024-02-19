import * as CoreTakeoffAction from '../core-takeoff.actions';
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

  describe('contentLoading', () => {
    it('should set the catalog from where the content originates and the itemId', () => {
      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.contentLoading({ catalog: 'catalog', itemId: 'item-id' })
      );

      expect(result.catalog).toBe('catalog');
      expect(result.itemId).toBe('item-id');
    });
  });

  describe('detailsLoaded', () => {
    it('should set the content details', () => {
      const loadedDetails = {
        catalog: 'catalog',
        description: 'description',
        itemId: 'item-id',
        catalogNumber: 'catalog-number',
        itemType: 'item-type',
        installationType: 'installation-type',
        manufacturer: 'manufacturer',
        isAssembly: true
      } as any;

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.detailsLoaded({
          details: loadedDetails,
        })
      );

      expect(result).toEqual(jasmine.objectContaining(loadedDetails));
    });
  });

  describe('descriptionUpdated', () => {
    it('should set the description', () => {
      const description = 'desc';

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.descriptionUpdated({
          description: description,
        })
      );

      expect(result.description).toEqual(description);
    });
  });

  describe('catalogNumberUpdated', () => {
    it('should set the catalog number', () => {
      const catalogNumber = '34234';

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.catalogNumberUpdated({
          catalogNumber: catalogNumber,
        })
      );

      expect(result.catalogNumber).toEqual(catalogNumber);
    });
  });

  describe('itemTypeUpdated', () => {
    it('should set the item type', () => {
      const itemType = 'itemType';

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.itemTypeUpdated({
          itemType: itemType,
        })
      );

      expect(result.itemType).toEqual(itemType);
    });
  });

  describe('manufacturerUpdated', () => {
    it('should set the manufacturer', () => {
      const manufacturer = 'manufacturer';

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.manufacturerUpdated({
          manufacturer: manufacturer,
        })
      );
      expect(result.manufacturer).toEqual(manufacturer);
    });
  });

  describe('generateNewItemId', () => {
    it('should set generate a new itemId', () => {
      const id = state.itemId;

      const result = takeoffDetailReducer(
        state,
        CoreTakeoffAction.generateNewItemId()
      );
      expect(result.itemId).not.toEqual(id);
    });
  });
});
