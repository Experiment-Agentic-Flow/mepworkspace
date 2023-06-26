import { CableEntity } from './cable.models';
import { CablePartialState, initialCableState } from './cable.reducer';
import * as CableSelectors from './cable.selectors';

describe('Cable Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCableId = (it: CableEntity) => it.id;
  
  let state: CablePartialState;

  beforeEach(() => {
    state = {
      cable: { ...initialCableState, loaded: true }
    };
  });
 
  it('isLoaded() should return the current "loaded" status', () => {
    const result = CableSelectors.isLoaded(state);

    expect(result).toBe(true);
  });
});
