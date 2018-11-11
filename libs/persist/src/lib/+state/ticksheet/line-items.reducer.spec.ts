import { LineItemsLoaded } from './line-items.actions';
import {
  LineItemsState,
  LineItems,
  tickSheetInitialState,
  lineItemsReducer
} from './line-items.reducer';

describe('LineItems Reducer', () => {
  const getLineItemsId = it => it['id'];
  let createLineItems;

  beforeEach(() => {
    createLineItems = (id: string, name = ''): LineItems => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid LineItems actions ', () => {
    it('should return set the list of known LineItems', () => {
      const lineItemss = [
        createLineItems('PRODUCT-AAA'),
        createLineItems('PRODUCT-zzz')
      ];
      const action = new LineItemsLoaded(lineItemss);
      const result: LineItemsState = lineItemsReducer(tickSheetInitialState, action);
      const selId: string = getLineItemsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = lineItemsReducer(tickSheetInitialState, action);

      expect(result).toBe(tickSheetInitialState);
    });
  });
});
