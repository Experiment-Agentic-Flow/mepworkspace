import { PipingItemsLoaded, UpdatePipingItem } from './summary.actions';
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

    it('should update piping item field when processing UpdatePipingItem action when provided with an updatable field name', () => {

      const state: SummaryState = {
        pipingItems: [<any>{ id: 'id', quotedNetPrice: 10 }],
        pipingItemsLoaded: true
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePipingItem({ id: 'id', property: 'quotedNetPrice', value: 20});

      const currentState=summaryReducer(state, action);
      expect(currentState.pipingItems.filter(item => item.id === 'id')[0].quotedNetPrice).toBe(20);

    });

    it('should not update piping item field when processing UpdatePipingItem action when a non-updateable field name is specified', () => {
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
