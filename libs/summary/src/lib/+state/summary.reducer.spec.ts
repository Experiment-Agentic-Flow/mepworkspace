import { PipingItemsLoaded } from './summary.actions';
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
    it('should return set the list of piping items', () => {
      const pipingItems = [createPipingItem('item-1'), createPipingItem('item-2')];
      const action = new PipingItemsLoaded(pipingItems);
      const result: SummaryState = summaryReducer(initialState, action);
      const selId: string = getPipingItemId(result.pipingItems[1]);

      expect(result.pipingItemsLoaded).toBe(true);
      expect(result.pipingItems.length).toBe(2);
      expect(selId).toBe('item-2');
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
