import {
  WbsItemsLoaded,
  ClearCreatedWbsItem,
  ClearUpdatedWbsItem,
  WbsItemDeleted,
  WbsItemCreated,
  WbsItemEdited,
  ClearWbsItemsState,
} from './wbs-items.actions';
import { initialStateWbsItems, wbsItemsReducer } from './wbs-items.reducer';
import { WbsItemsState } from './wbs-items-state.interface';
import { WbsItemDto } from '../models/dto/wbsitem';

describe('WbsItems Reducer', () => {
  const getWbsItemsId = (it) => it['id'];
  let createWbsItems;

  beforeEach(() => {
    createWbsItems = (
      id: string,
      code: string,
      libraryId: string,
      name: string,
      unit: string,
      keyQuantityType: string,
      parentWorkBreakDownId: string,
      workBreakDownTypeId: string,
      lastModified: Date,
      lastModifiedBy: string,
      rootWorkBreakDownTypeId: string
    ): WbsItemDto => ({
      id,
      code,
      libraryId,
      name,
      unit,
      keyQuantityType,
      parentWorkBreakDownId,
      workBreakDownTypeId,
      lastModified,
      lastModifiedBy,
      rootWorkBreakDownTypeId,
    });
  });

  describe('WbsItemsLoaded', () => {
    it('should return set the list of known WbsItems', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-zzz')];
      const action = new WbsItemsLoaded(wbsItems);
      const result: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      const selId: string = getWbsItemsId(result.wbsItemList[1]);

      expect(result.loaded).toBe(true);
      expect(result.wbsItemList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('WbsItemCreated', () => {
    it('should check wbs item created', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA')];
      const action = new WbsItemsLoaded(wbsItems);
      const loadResult: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);

      const selWbsItem = createWbsItems('PRODUCT-zzz');
      const deletedAction = new WbsItemCreated(selWbsItem);
      const result: WbsItemsState = wbsItemsReducer(loadResult, deletedAction);
      expect(result.wbsItemList.length).toBe(2);
      expect(result.created).toBe(selWbsItem);
      expect(result.createdId).toBe(selWbsItem.id);
    });
  });

  describe('WbsItemEdited', () => {
    it('should check wbs item edited', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA', 'unit 1'), createWbsItems('PRODUCT-zzz', 'unit 2')];
      const action = new WbsItemsLoaded(wbsItems);
      const loadResult: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      const selWbsItem = loadResult.wbsItemList[1];

      const updatedAction = new WbsItemEdited(selWbsItem);
      //selWbsItem.unit = 'unit 22'
      const result: WbsItemsState = wbsItemsReducer(loadResult, updatedAction);
      expect(result.wbsItemList.length).toBe(2);
      //expect(result.wbsItemList[1].unit).toBe(selWbsItem.unit);
    });
  });

  describe('WbsItemDeleted', () => {
    it('should check wbs item deleted', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-zzz')];
      const action = new WbsItemsLoaded(wbsItems);
      const loadResult: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      const selWbsItem = loadResult.wbsItemList[1];

      const deletedAction = new WbsItemDeleted(selWbsItem.id);
      const result: WbsItemsState = wbsItemsReducer(loadResult, deletedAction);
      expect(result.wbsItemList[1]).toBeFalsy();
    });

    it('should check wbs item not deleted', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-zzz')];
      const action = new WbsItemsLoaded(wbsItems);
      const loadResult: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      const selWbsItem = loadResult.wbsItemList[1];

      const deletedAction = new WbsItemDeleted('');
      const result: WbsItemsState = wbsItemsReducer(loadResult, deletedAction);
      expect(result.wbsItemList[1]).toBeTruthy();
    });
  });

  describe('ClearCreatedWbsItem', () => {
    it('should check clear created wbs items', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA')];
      const wbsItemsLoadedAction = new WbsItemsLoaded(wbsItems);
      const loadResult: WbsItemsState = wbsItemsReducer(initialStateWbsItems, wbsItemsLoadedAction);

      const selWbsItem = createWbsItems('PRODUCT-zzz');
      const createdAction = new WbsItemCreated(selWbsItem);
      const createdResult: WbsItemsState = wbsItemsReducer(loadResult, createdAction);

      const action = new ClearCreatedWbsItem();
      const result: WbsItemsState = wbsItemsReducer(createdResult, action);
      expect(result.created).toBeNull();
      expect(result.createdId).toBeNull();
    });
  });

  describe('ClearUpdatedWbsItem', () => {
    it('should clear the updated wbs item', () => {
      const wbsItems = [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-zzz')];
      const action = new ClearUpdatedWbsItem();
      const result: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);

      expect(result.updated).toBe(null);
    });
  });

  describe('ClearWbsItemsState', () => {
    it('should clear the state', () => {
      const action = new ClearWbsItemsState();
      const result: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      expect(result.loaded).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = wbsItemsReducer(undefined, action);
      expect(result).toBe(initialStateWbsItems);
    });
  });
});
