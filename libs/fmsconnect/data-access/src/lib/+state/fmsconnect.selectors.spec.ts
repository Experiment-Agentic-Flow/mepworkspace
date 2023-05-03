import { FmsconnectEntity } from './fmsconnect.models';
import { fmsconnectAdapter, FmsconnectPartialState, initialFmsconnectState } from './fmsconnect.reducer';
import * as FmsconnectSelectors from './fmsconnect.selectors';

describe('Fmsconnect Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getFmsconnectId = (it: FmsconnectEntity) => it.id;
  const createFmsconnectEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as FmsconnectEntity);

  let state: FmsconnectPartialState;

  beforeEach(() => {
    state = {
      fmsconnect: fmsconnectAdapter.setAll(
        [
          createFmsconnectEntity('PRODUCT-AAA'),
          createFmsconnectEntity('PRODUCT-BBB'),
          createFmsconnectEntity('PRODUCT-CCC'),
        ],
        {
          ...initialFmsconnectState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Fmsconnect Selectors', () => {
    it('selectAllFmsconnect() should return the list of Fmsconnect', () => {
      const results = FmsconnectSelectors.selectAllFmsconnect(state);
      const selId = getFmsconnectId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = FmsconnectSelectors.selectEntity(state) as FmsconnectEntity;
      const selId = getFmsconnectId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectFmsconnectLoaded() should return the current "loaded" status', () => {
      const result = FmsconnectSelectors.selectFmsconnectLoaded(state);

      expect(result).toBe(true);
    });

    it('selectFmsconnectError() should return the current "error" state', () => {
      const result = FmsconnectSelectors.selectFmsconnectError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
