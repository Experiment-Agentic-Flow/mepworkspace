import * as LayersActions from './layers.actions';
import { LayersState, initialState, reducer } from './layers.reducer';

describe('Layers Reducer', () => {


  beforeEach(() => {});


  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
