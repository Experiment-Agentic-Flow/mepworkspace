import { WbsItemDto } from '../models/dto/wbsitem';
import { WbsItemsPartialState } from './wbs-items-state.interface';
import { wbsItemsQuery } from './wbs-items.selectors';

describe('WbsItems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getWbsItemsId = (it) => it['id'];

  let storeState: WbsItemsPartialState;

  beforeEach(() => {
    const createWbsItems = (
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
    storeState = {
      wbsItems: {
        wbsItemList: [
          createWbsItems('PRODUCT-AAA', '1', '1', 'Name', '', '', null, '1', new Date(), '1', '1'),
          createWbsItems('PRODUCT-BBB', '2', '2', 'Name', '', '', '1', '2', new Date(), '1', '1'),
          createWbsItems('PRODUCT-CCC', '3', '3', 'Name', '', '', '2', '3', new Date(), '1', '2'),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        created: undefined,
        createdId: undefined,
      },
    };
  });

  describe('getAllWbsItems', () => {
    it('should return the list of WbsItems', () => {
      let results = wbsItemsQuery.getAllWbsItems(storeState);
      const selId = getWbsItemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');

      storeState = {
        wbsItems: {
          ...storeState.wbsItems,
          loaded: false,
        },
      };
      results = wbsItemsQuery.getAllWbsItems(storeState);

      expect(results.length).toBe(0);
    });
  });

  describe('getLoaded', () => {
    it("should return the current 'loaded' status", () => {
      const result = wbsItemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getError', () => {
    it("should return the current 'error' storeState", () => {
      const result = wbsItemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getCreated', () => {
    it("should return the current 'created' storeState", () => {
      let result = wbsItemsQuery.getCreated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        wbsItems: {
          ...storeState.wbsItems,
          created: storeState.wbsItems.wbsItemList[0],
        },
      };
      result = wbsItemsQuery.getCreated(storeState);
      expect(result.id).toBe('PRODUCT-AAA');
    });
  });

  describe('getUpdated', () => {
    it("should return the current 'created' storeState", () => {
      let result = wbsItemsQuery.getUpdated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        wbsItems: {
          ...storeState.wbsItems,
          updated: storeState.wbsItems.wbsItemList[0],
        },
      };
      result = wbsItemsQuery.getUpdated(storeState);
      expect(result.id).toBe('PRODUCT-AAA');
    });
  });

  describe('getCreatedId', () => {
    it("should return the current 'createdId' storeState", () => {
      let result = wbsItemsQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        wbsItems: {
          ...storeState.wbsItems,
          createdId: storeState.wbsItems.wbsItemList[1].id,
        },
      };
      result = wbsItemsQuery.getCreatedId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });

  describe('getDeletedWbsItemId', () => {
    it("should return the current 'deletedWbsItemId' storeState", () => {
      let result = wbsItemsQuery.getDeletedWbsItemId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        wbsItems: {
          ...storeState.wbsItems,
          deletedWbsItemId: storeState.wbsItems.wbsItemList[1].id,
        },
      };
      result = wbsItemsQuery.getDeletedWbsItemId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });
});
