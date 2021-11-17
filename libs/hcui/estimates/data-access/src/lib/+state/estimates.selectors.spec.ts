import { EstimatesEntity } from './estimates.models';
import { State, estimatesAdapter, initialState } from './estimates.reducer';
import * as EstimatesSelectors from './estimates.selectors';

describe('Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getEstimatesId = (it) => it['id'];
  const createEstimatesEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as EstimatesEntity);

  let state;

  beforeEach(() => {
    state = {
      estimates: estimatesAdapter.setAll(
        [
          createEstimatesEntity('PRODUCT-AAA'),
          createEstimatesEntity('PRODUCT-BBB'),
          createEstimatesEntity('PRODUCT-CCC'),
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

  describe('Estimates Selectors', () => {
    it('getAllEstimates() should return the list of Estimates', () => {
      const results = EstimatesSelectors.getAllEstimates(state);
      const selId = getEstimatesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = EstimatesSelectors.getSelected(state);
      const selId = getEstimatesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getEstimatesLoaded() should return the current 'loaded' status", () => {
      const result = EstimatesSelectors.getEstimatesLoaded(state);

      expect(result).toBe(true);
    });

    it("getEstimatesError() should return the current 'error' state", () => {
      const result = EstimatesSelectors.getEstimatesError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
