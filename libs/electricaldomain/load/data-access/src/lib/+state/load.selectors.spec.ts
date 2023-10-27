import { LoadEntity } from './load.models';
import { loadAdapter, LoadPartialState, initialLoadState } from './load.reducer';
import * as LoadSelectors from './load.selectors';

describe('Load Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLoadId = (it: LoadEntity) => it.id;
  const createLoadEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LoadEntity);

  let state: LoadPartialState;

  beforeEach(() => {
    state = {
      load: loadAdapter.setAll(
        [createLoadEntity('PRODUCT-AAA'), createLoadEntity('PRODUCT-BBB'), createLoadEntity('PRODUCT-CCC')],
        {
          ...initialLoadState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Load Selectors', () => {
    it('selectAllLoad() should return the list of Load', () => {
      const results = LoadSelectors.selectAllLoad(state);
      const selId = getLoadId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = LoadSelectors.selectEntity(state) as LoadEntity;
      const selId = getLoadId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectLoadLoaded() should return the current "loaded" status', () => {
      const result = LoadSelectors.selectLoadLoaded(state);

      expect(result).toBe(true);
    });

    it('selectLoadError() should return the current "error" state', () => {
      const result = LoadSelectors.selectLoadError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
