import { contentDataQuery } from './content-data.selectors';
import { SearchResultsViewModel } from '../models/search-view.model';
import {
  LuckinsFittingViewModel,
  LuckinsItemPriceViewModel,
  LuckinsSearchResultsViewModel,
} from '@hcworkspace/shared/content-providers/luckins/data-access';
import { LuckinsItemPriceUpdate } from '@hcworkspace/hcui/legacy/luckinsmodule';

describe('ContentData Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let storeState;
  let storeStateNotLoaded;
  let createItemPriceUpdates;

  beforeEach(() => {
    const createContentData = (fittingEntryID: number): SearchResultsViewModel =>
      <any>{
        fittingEntryID: fittingEntryID,
      };
    const createItemDetails = (itemId: string): LuckinsFittingViewModel =>
      <any>{
        tsiItemCode: itemId,
      };
    const createItemPrice = (price: string): LuckinsItemPriceViewModel =>
      <any>{
        price: price,
      };
    createItemPriceUpdates = (price: number, priceEffectiveDate: Date): LuckinsItemPriceUpdate =>
      <any>{
        price: price,
        priceEffectiveDate: priceEffectiveDate,
      };

    storeState = {
      contentData: {
        list: [createContentData(1), createContentData(2)],
        selectedId: 2,
        error: ERROR_MSG,
        loaded: true,
        itemDetailsLoaded: true,
        itemDetails: createItemDetails('123'),
        price: createItemPrice('10.3'),
        priceUpdates: [createItemPriceUpdates(12, <any>{})],
        priceUpdatesLoaded: true,
      },
    };

    storeStateNotLoaded = {
      contentData: {
        list: [createContentData(1)],
        selectedId: 0,
        error: ERROR_MSG,
        loaded: false,
      },
    };
  });

  describe('ContentData Selectors', () => {
    it('getAllContentData() should return the list of ContentData', () => {
      const results = contentDataQuery.getAllContentData(storeState);

      expect(results.length).toBe(2);
    });

    it('getAllContentData() should return an empty list if data is not loaded', () => {
      const results = contentDataQuery.getAllContentData(storeStateNotLoaded);

      expect(results.length).toBe(0);
    });

    it('getSelectedContentData() should return undefined when the content data list is empty', () => {
      storeState.contentData.list = [];
      const result = contentDataQuery.getSelectedContentData(storeState);

      expect(result).toBeUndefined();
    });

    it('getSelectedContentData() should return the selected item as SearchResultsViewModel when the data result contains a property fittingEntryID', () => {
      const result = contentDataQuery.getSelectedContentData(storeState);
      const selId = (result as SearchResultsViewModel).fittingEntryID;

      expect(selId).toBe(2);
    });

    it('getSelectedContentData() should return the selected item as LuckinsSearchResultsViewModel when the data result contains a property tsiItemCode', () => {
      const createLuckinsContentData = (tsiItemCode: string): LuckinsSearchResultsViewModel =>
        <any>{
          tsiItemCode: tsiItemCode,
        };

      let storeState = {
        contentData: {
          list: [
            createLuckinsContentData('code1'),
            createLuckinsContentData('code2'),
            createLuckinsContentData('code3'),
          ],
          selectedId: 'code3',
          error: ERROR_MSG,
          loaded: true,
        },
      };

      const result = contentDataQuery.getSelectedContentData(storeState);
      const selectedTSICode = (result as LuckinsSearchResultsViewModel).tsiItemCode;

      expect(selectedTSICode).toBe('code3');
    });

    it('getSelectedContentData() should return undefined', () => {
      const result = contentDataQuery.getSelectedContentData(storeStateNotLoaded);

      expect(result).toBe(undefined);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = contentDataQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it('getSelectedId() should return the selected item id', () => {
      const result = contentDataQuery.getSelectedId(storeState);

      expect(result).toBe(2);
    });

    it("getItemDetailsLoaded() should return the current 'itemDetailsLoaded' status", () => {
      const result = contentDataQuery.getItemDetailsLoaded(storeState);

      expect(result).toBe(true);
    });

    it('getItemDetails() should return the itemDetails of ContentData', () => {
      const result = contentDataQuery.getItemDetails(storeState);
      const selectedTSICode = (result as LuckinsFittingViewModel).tsiItemCode;

      expect(selectedTSICode).toBe('123');
    });

    it('getItemDetails() should return null', () => {
      const result = contentDataQuery.getItemDetails(storeStateNotLoaded);

      expect(result).toBe(null);
    });

    it('getLuckinsItemPrice() should return the price', () => {
      const result = contentDataQuery.getLuckinsItemPrice(storeState);

      expect(result).toEqual(<any>{ price: '10.3' });
    });
  });
});
