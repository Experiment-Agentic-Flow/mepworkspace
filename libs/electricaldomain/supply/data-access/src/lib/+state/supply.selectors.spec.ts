import { SupplyEntity } from './supply.models';
import { supplyAdapter, SupplyPartialState, initialSupplyState } from './supply.reducer';
import * as SupplySelectors from './supply.selectors';

describe('Supply Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSupplyId = (it: SupplyEntity) => it.supplyId;
  const createSupplyEntity = (supplyId: string, name = '') =>
    ({
      supplyId,
      name: name || `name-${supplyId}`,
    } as SupplyEntity);

  let state: SupplyPartialState;

  beforeEach(() => {
    state = {
      supply: supplyAdapter.setAll(
        [createSupplyEntity('PRODUCT-AAA'), createSupplyEntity('PRODUCT-BBB'), createSupplyEntity('PRODUCT-CCC')],
        {
          ...initialSupplyState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Supply Selectors', () => {
    it('getAllSupply() should return the list of Supply', () => {
      const results = SupplySelectors.getAllSupply(state);
      const selId = getSupplyId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = SupplySelectors.getSelected(state) as SupplyEntity;
      const selId = getSupplyId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSupplyLoaded() should return the current "loaded" status', () => {
      const result = SupplySelectors.getSupplyLoaded(state);

      expect(result).toBe(true);
    });

    it('getSupplyError() should return the current "error" state', () => {
      const result = SupplySelectors.getSupplyError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
