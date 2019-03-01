import { PipingItemsLoaded, UpdatePipingItemDiscountMultiplier, UpdatePipingItemNetPrice } from './summary.actions';
import { SummaryState, initialState, summaryReducer } from './summary.reducer';

describe('Summary Reducer', () => {
  
  const getPipingItemId = it => it['id'];
  let createPipingItem;

  beforeEach(() => {
    createPipingItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid piping item actions ', () => {
    it('should set the list of piping items when processing PipingItemsLoaded action', () => {
      const pipingItems = [createPipingItem('item-1'), createPipingItem('item-2')];
      const action = new PipingItemsLoaded(pipingItems);
      const result: SummaryState = summaryReducer(initialState, action);
      const selId: string = getPipingItemId(result.pipingItems[1]);

      expect(result.pipingItemsLoaded).toBe(true);
      expect(result.pipingItems.length).toBe(2);
      expect(selId).toBe('item-2');
    });

    it('should update piping item discount multiplier field when processing UpdatePipingItemDiscountMultiplier action ', () => {

      const state: SummaryState = {
        pipingItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pipingItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePipingItemDiscountMultiplier({ id: 'id', discountMultiplier: 0.5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pipingItems.filter(item => item.id === 'id')[0].discountMultiplier).toBe(0.5);

    });

    it('should recalculate net price field when processing UpdatePipingItemDiscountMultiplier action ', () => {

      const state: SummaryState = {
        pipingItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pipingItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePipingItemDiscountMultiplier({ id: 'id', discountMultiplier: 0.5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pipingItems.filter(item => item.id === 'id')[0].netPrice).toBe(5);
    });    

    it('should update piping item net price field when processing UpdatePipingItemNetPrice action' ,()=> {

      const state: SummaryState = {
        pipingItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pipingItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePipingItemNetPrice({ id: 'id', netPrice: 5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pipingItems.filter(item => item.id === 'id')[0].netPrice).toBe(5);
    });

    it('should recalculate discount multiplier field when processing  UpdatePipingItemNetPrice action', () => {

      const state: SummaryState = {
        pipingItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }],
        pipingItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePipingItemNetPrice({ id: 'id', netPrice: 5 });
      const currentState=summaryReducer(state, action);
      expect(currentState.pipingItems.filter(item => item.id === 'id')[0].discountMultiplier).toBe(0.5);

    });

      

    //   const state: SummaryState = {
    //     pipingItems: [<any>{ id: 'id', quotedNetPrice: 10 }],
    //     pipingItemsLoaded: true
    //   };
    //   summaryReducer(state, <any>{});

    //   const action = new UpdatePipingItem({ id: 'id',update: { property: 'quotedNetPrice', value: 20 }})
    // ;

    //   const currentState=summaryReducer(state, action);
    //   expect(currentState.pipingItems.filter(item => item.id === 'id')[0].quotedNetPrice).toBe(20);

    // });


  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = summaryReducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });
});
