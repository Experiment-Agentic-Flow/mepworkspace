import { DirectCostsEntity } from './direct-costs.models';
import { initialState } from './direct-costs.reducer';
import * as DirectCostsSelectors from './direct-costs.selectors';

describe('DirectCosts Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getDirectCostsId = (it) => it['id'];
  const createDirectCostsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DirectCostsEntity);

  let state;

  beforeEach(() => {});

  describe('DirectCosts Selectors', () => {});
});
