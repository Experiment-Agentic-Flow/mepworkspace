import { LayersEntity } from './layers.models';
import * as LayersActions from './layers.actions';
import { LayersState, initialState, reducer } from './layers.reducer';

describe('Layers Reducer', () => {
  const createLayersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LayersEntity);

  beforeEach(() => {});

  describe('valid Layers actions', () => {
    it('loadLayersSuccess should return set the list of known Layers', () => {
      const layers = [createLayersEntity('PRODUCT-AAA'), createLayersEntity('PRODUCT-zzz')];
      const action = LayersActions.loadLayersSuccess({ layers });

      const result: LayersState = reducer(initialState, action);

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
