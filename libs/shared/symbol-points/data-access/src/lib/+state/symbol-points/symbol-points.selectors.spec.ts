import { SymbolPointsEntity } from './symbol-points.models';
import { State, symbolPointsAdapter, initialState } from './symbol-points.reducer';
import * as SymbolPointsSelectors from './symbol-points.selectors';

describe('SymbolPoints Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSymbolPointsId = (it) => it['id'];
  const createSymbolPointsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SymbolPointsEntity);

  let state;

  beforeEach(() => {
    state = {
      symbolPoints: symbolPointsAdapter.setAll(
        [
          createSymbolPointsEntity('PRODUCT-AAA'),
          createSymbolPointsEntity('PRODUCT-BBB'),
          createSymbolPointsEntity('PRODUCT-CCC'),
        ],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('SymbolPoints Selectors', () => {
    it('getAllSymbolPoints() should return the list of SymbolPoints', () => {
      const results = SymbolPointsSelectors.getAllSymbolPoints(state);
      const selId = getSymbolPointsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = SymbolPointsSelectors.getSelected(state);
      const selId = getSymbolPointsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getSymbolPointsLoaded() should return the current 'loaded' status", () => {
      const result = SymbolPointsSelectors.getSymbolPointsLoaded(state);

      expect(result).toBe(true);
    });

    it("getSymbolPointsError() should return the current 'error' state", () => {
      const result = SymbolPointsSelectors.getSymbolPointsError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
