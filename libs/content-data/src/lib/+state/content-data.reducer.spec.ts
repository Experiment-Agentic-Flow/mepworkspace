import { LuckinsItemPriceUpdate } from '@hcworkspace/content-data';
import { LuckinsItemPriceViewModel } from './../models/luckins-item-price-view.model';
import {
  ContentDataLoaded,
  RowItemSelected,
  ClearContentData,
  ClearSelectedId,
  ItemDetailsLoaded,
  DataSourceItemsLoaded,
  PriceForLuckinsItemsLoaded,
  FetchPriceForLuckinsItems,
  UnloadPricing,
  CheckForPriceUpdates,
  PriceUpdatesLoaded
} from './content-data.actions';
import { ContentDataState, initialState, contentDataReducer } from './content-data.reducer';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';

describe('ContentData Reducer', () => {
  describe('valid ContentData actions ', () => {
    it('should return set the list of known ContentData', () => {
      const contentDatas = [<any>{}];

      const action = new ContentDataLoaded(contentDatas);
      const result: ContentDataState = contentDataReducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(1);
      expect(result.showSearchResults).toBe(true);
    });

    it('should return the item form selected row', () => {
      const selectedItem = '1234';
      const action = new RowItemSelected(selectedItem);
      const state = <any>{ list: [], showSearchResults: true, loaded: true };

      const result: ContentDataState = contentDataReducer(state, action);

      expect(result.selectedId).toBe(selectedItem);
    });

    it('ClearContentData - should remove the result from the grid and set loaded to false', () => {
      const action = new ClearContentData();
      const state = <any>{
        list: <any>[{ tsiItemCode: '1234', catalogueNumber: 'cnr1234', description: 'description' }],
        showSearchResults: true,
        loaded: true
      };

      const result: ContentDataState = contentDataReducer(state, action);
      expect(result.list.length).toBe(0);
      expect(result.loaded).toBe(false);
      expect(result.itemDetailsLoaded).toBe(false);
    });

    it('should set selectedId to null from clearSelectedId', () => {
      const action = new ClearSelectedId();
      const state = <any>{ list: [], showSearchResults: true, loaded: true, selectedId: 'itemId' };

      const result: ContentDataState = contentDataReducer(state, action);

      expect(result.selectedId).toBe(null);
    });

    it('should return the itemDetails and set itemDetailsLoaded to true from ItemDetailsLoaded ', () => {
      const itemDetailsExpected: LuckinsFittingViewModel = <any>{};
      const action = new ItemDetailsLoaded(itemDetailsExpected);
      const state = <any>{ list: [], showSearchResults: true, loaded: true, selectedId: 'itemId' };

      const result: ContentDataState = contentDataReducer(state, action);

      expect(result.itemDetailsLoaded).toBe(true);
      expect(result.itemDetails).toBe(itemDetailsExpected);
    });

    it('should return the list of items updated with the current page items from DataSourceItemsLoaded ', () => {
      const previousState: ContentDataState = <any>{
        list: [
          <any>{ tsiItemCode: '11', catalogueNumber: 'c1' },
          <any>{ tsiItemCode: '12', catalogueNumber: '' },
          <any>{ tsiItemCode: '13', catalogueNumber: 'c3' }
        ]
      };

      const items = [<any>{ tsiItemCode: '12', catalogueNumber: 'c2' }];

      const action = new DataSourceItemsLoaded(items);
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.list.length).toBe(3);
      expect(result.list[1]).toEqual(items[0]);
    });

    it('should return the price from PriceForLuckinsItemsLoaded', () => {
      const previousState: ContentDataState = <any>{
        price: null
      };

      const price: LuckinsItemPriceViewModel = <any>{
        tsiItemCode: '1234',
        price: '10.5'
      };

      const action = new PriceForLuckinsItemsLoaded(price);
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.price).toBe(price);
    });

    it('should clear the price on FetchPriceForLuckinsItems', () => {
      const previousState: ContentDataState = <any>{
        price: {
          tsiItemCode: '1234',
          price: '10.5'
        }
      };

      const action = new FetchPriceForLuckinsItems('1234');
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.price).toBe(null);
    });

    it('should clear the price on UnloadPricing', () => {
      const previousState: ContentDataState = <any>{
        price: {
          tsiItemCode: '1234',
          price: '10.5'
        }
      };

      const action = new UnloadPricing();
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.price).toBe(null);
    });

    it('should clear the priceUpdates on CheckForPriceUpdates', () => {
      const previousState: ContentDataState = <any>{
        priceUpdates: [<any>{}],
        priceUpdatesLoaded: true
      };

      const action = new CheckForPriceUpdates(<any>{});
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.priceUpdates.length).toBe(0);
      expect(result.priceUpdatesLoaded).toBe(false);
    });

    it('should return the priceUpdates on PriceUpdatesLoaded', () => {
      const previousState: ContentDataState = <any>{
        priceUpdates: [],
        priceUpdatesLoaded: false
      };

      const priceUpdates: LuckinsItemPriceUpdate = <any>{
        price: 12
      };

      const action = new PriceUpdatesLoaded([priceUpdates]);
      const result: ContentDataState = contentDataReducer(previousState, action);

      expect(result.priceUpdates).toEqual([priceUpdates]);
      expect(result.priceUpdates.length).toBe(1);
      expect(result.priceUpdatesLoaded).toBe(true);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = contentDataReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
