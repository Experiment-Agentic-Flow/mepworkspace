import { SymbolPointsEntity } from './symbol-points.models';
import * as SymbolPointsActions from './symbol-points.actions';
import { State, initialState, reducer } from './symbol-points.reducer';

describe('SymbolPoints Reducer', () => {
  const createSymbolPointsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SymbolPointsEntity);

  beforeEach(() => {});

  describe('valid SymbolPoints actions', () => {
    it('loadSymbolPointsSuccess should return set the list of known SymbolPoints', () => {
      const symbolPoints = [createSymbolPointsEntity('PRODUCT-AAA'), createSymbolPointsEntity('PRODUCT-zzz')];
      const action = SymbolPointsActions.loadSymbolPointsSuccess({ symbolPoints });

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
