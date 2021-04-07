import { using } from 'jasmine-test-cases';

import * as DirectCostsActions from './direct-costs.actions';
import { directCostsReducer, DirectCostsState, initialState } from './direct-costs.reducer';

describe('DirectCosts Reducer', () => {
  beforeEach(() => {});

  using
    .cases([true, false])
    .it("should open or hide the Direct Costs side panel based on togglePanel action's payload", (payload: boolean) => {
      const action = DirectCostsActions.togglePanel({ opened: payload });
      const result: DirectCostsState = directCostsReducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isPanelOpened).toBe(payload);
    });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = directCostsReducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
