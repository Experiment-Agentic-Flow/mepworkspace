import { CableEntity } from './cable.models';
import { cableAdapter, CablePartialState, initialCableState } from './cable.reducer';
import * as CableSelectors from './cable.selectors';

describe('Cable Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCableId = (it: CableEntity) => it.id;
  const createCableEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as CableEntity);

  let state: CablePartialState;

  beforeEach(() => {
    state = {
      cable: cableAdapter.setAll(
        [createCableEntity('PRODUCT-AAA'), createCableEntity('PRODUCT-BBB'), createCableEntity('PRODUCT-CCC')],
        {
          ...initialCableState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Cable Selectors', () => {
    it('selectAllCable() should return the list of Cable', () => {
      const results = CableSelectors.selectAllCable(state);
      const selId = getCableId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = CableSelectors.selectEntity(state) as CableEntity;
      const selId = getCableId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectCableLoaded() should return the current "loaded" status', () => {
      const result = CableSelectors.selectCableLoaded(state);

      expect(result).toBe(true);
    });

    it('selectCableError() should return the current "error" state', () => {
      const result = CableSelectors.selectCableError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
