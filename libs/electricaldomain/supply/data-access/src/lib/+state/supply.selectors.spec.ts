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
 
  it('isLoaded() should return the current "loaded" status', () => {
    const result = SupplySelectors.isLoaded(state);

    expect(result).toBe(true);
  });

});
