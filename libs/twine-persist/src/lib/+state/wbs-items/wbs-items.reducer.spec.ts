import { WbsItemsLoaded } from './wbs-items.actions';
import { WbsItemsState, WbsItem, initialStateWbsItems, wbsItemsReducer } from './wbs-items.reducer';

describe('WbsItems Reducer', () => {
  const getWbsItemsId = it => it['id'];
  let createWbsItems;

  beforeEach(() => {
    createWbsItems = (
      id: string,
      code: string,
      libraryId: string,
      name: string,
      parentWorkBreakDownId: string,
      quantity: string,
      unit: string,
      workBreakDownTypeId: string,
      lastModified: Date,
      lastModifiedBy: string
    ): WbsItem => ({
      id,
      code,
      libraryId,
      name,
      parentWorkBreakDownId,
      quantity,
      unit,
      workBreakDownTypeId,
      lastModified,
      lastModifiedBy
    });
  });

  describe('valid WbsItems actions ', () => {
    it('should return set the list of known WbsItems', () => {
      const wbsItemss = [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-zzz')];
      const action = new WbsItemsLoaded(wbsItemss);
      const result: WbsItemsState = wbsItemsReducer(initialStateWbsItems, action);
      const selId: string = getWbsItemsId(result.wbsItemList[1]);

      expect(result.loaded).toBe(true);
      expect(result.wbsItemList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = wbsItemsReducer(initialStateWbsItems, action);

      expect(result).toBe(initialStateWbsItems);
    });
  });
});
