import { PricedItemsLoaded, UpdatePricedItemDiscountMultiplier, UpdatePricedItemNetPrice } from './summary.actions';
import { SummaryState, initialState, summaryReducer } from './summary.reducer';

describe('Summary Reducer', () => {
  
  const getPricedItemId = it => it['id'];
  let createPricedItem;

  beforeEach(() => {
    createPricedItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid priced item actions ', () => {
    it('should set the list of priced items when processing PricedItemsLoaded action', () => {
      const pricedItems = [createPricedItem('item-1'), createPricedItem('item-2')];
      const action = new PricedItemsLoaded(pricedItems);
      const result: SummaryState = summaryReducer(initialState, action);
      const selId: string = getPricedItemId(result.pricedItems[1]);

      expect(result.pricedItemsLoaded).toBe(true);
      expect(result.pricedItems.length).toBe(2);
      expect(selId).toBe('item-2');
    });

    it('should update priced item discount multiplier field when processing UpdatePricedItemDiscountMultiplier action ', () => {

      const state: SummaryState = {
        pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pricedItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ id: 'id', discountMultiplier: 0.5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pricedItems.filter(item => item.id === 'id')[0].discountMultiplier).toBe(0.5);

    });

    it('should recalculate net price field when processing UpdatePricedItemDiscountMultiplier action ', () => {

      const state: SummaryState = {
        pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pricedItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ id: 'id', discountMultiplier: 0.5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pricedItems.filter(item => item.id === 'id')[0].netPrice).toBe(5);
    });    

    it('should update priced item net price field when processing UpdatePricedItemNetPrice action' ,()=> {

      const state: SummaryState = {
        pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pricedItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ id: 'id', netPrice: 5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pricedItems.filter(item => item.id === 'id')[0].netPrice).toBe(5);
    });

    it('should recalculate discount multiplier field when processing UpdatePricedItemNetPrice action when price >0', () => {

      const state: SummaryState = {
        pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pricedItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ id: 'id', netPrice: 5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pricedItems.filter(item => item.id === 'id')[0].discountMultiplier).toBe(0.5);

    });

    it('should NOT recalculate discount multiplier when processing UpdatePricedItemNetPrice action when price =0', () => {

      const state: SummaryState = {
        pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 0 }],
        pricedItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ id: 'id', netPrice: 5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.pricedItems.filter(item => item.id === 'id')[0].discountMultiplier).toBe(1.0);
    });

  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = summaryReducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });
});
