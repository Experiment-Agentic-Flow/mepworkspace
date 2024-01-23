import { DistributionboardEntity } from './distributionboard.models';
import {
  distributionboardAdapter,
  DistributionboardPartialState,
  initialDistributionboardState,
} from './distributionboard.reducer';
import * as DistributionboardSelectors from './distributionboard.selectors';

describe('Distributionboard Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getDistributionboardId = (it: DistributionboardEntity) => it.id;
  const createDistributionboardEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DistributionboardEntity);

  let state: DistributionboardPartialState;

  beforeEach(() => {
    state = {
      distributionboard: distributionboardAdapter.setAll(
        [
          createDistributionboardEntity('PRODUCT-AAA'),
          createDistributionboardEntity('PRODUCT-BBB'),
          createDistributionboardEntity('PRODUCT-CCC'),
        ],
        {
          ...initialDistributionboardState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Distributionboard Selectors', () => {
    it('selectAllDistributionboard() should return the list of Distributionboard', () => {
      const results = DistributionboardSelectors.selectAllDistributionboard(state);
      const selId = getDistributionboardId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = DistributionboardSelectors.selectEntity(state) as DistributionboardEntity;
      const selId = getDistributionboardId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectDistributionboardLoaded() should return the current "loaded" status', () => {
      const result = DistributionboardSelectors.selectDistributionboardLoaded(state);

      expect(result).toBe(true);
    });

    it('selectDistributionboardError() should return the current "error" state', () => {
      const result = DistributionboardSelectors.selectDistributionboardError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
