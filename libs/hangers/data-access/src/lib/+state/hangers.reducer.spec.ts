import { HangersEntity } from './hangers.models';
import * as HangersActions from './hangers-start.actions';
import { State, initialState, reducer } from './hangers.reducer';

describe('Hangers Reducer', () => {
  const createHangersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`
    } as HangersEntity);

  beforeEach(() => {});

  describe('valid Hangers actions', () => {
    it('loadHangersSuccess should return set the list of known Hangers', () => {
      const hangers = [createHangersEntity('PRODUCT-AAA'), createHangersEntity('PRODUCT-zzz')];
      const action = HangersActions.loadHangersSuccess({ hangers });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
