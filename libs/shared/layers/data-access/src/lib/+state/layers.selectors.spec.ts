import { LayersEntity } from './layers.models';
import { LayersState, layersAdapter, initialState } from './layers.reducer';
import * as LayersSelectors from './layers.selectors';

describe('Layers Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLayersId = (it) => it['id'];
  const createLayersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LayersEntity);

  let state;

  beforeEach(() => {
    state = {
      layers: layersAdapter.setAll(
        [createLayersEntity('PRODUCT-AAA'), createLayersEntity('PRODUCT-BBB'), createLayersEntity('PRODUCT-CCC')],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Layers Selectors', () => {
    it('getAllLayers() should return the list of Layers', () => {
      const results = LayersSelectors.getAllLayers(state);
      const selId = getLayersId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = LayersSelectors.getSelected(state);
      const selId = getLayersId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLayersLoaded() should return the current 'loaded' status", () => {
      const result = LayersSelectors.getLayersLoaded(state);

      expect(result).toBe(true);
    });

    it("getLayersError() should return the current 'error' state", () => {
      const result = LayersSelectors.getLayersError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
