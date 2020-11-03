import { HangersEntity } from './hangers.models';
import { State, hangersAdapter, initialState } from './hangers.reducer';
import * as HangersSelectors from './hangers.selectors';

describe('Hangers Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getHangersId = it => it['id'];
  const createHangersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`
    } as HangersEntity);

  let state;

  beforeEach(() => {
    state = {
      hangers: hangersAdapter.addAll(
        [createHangersEntity('PRODUCT-AAA'), createHangersEntity('PRODUCT-BBB'), createHangersEntity('PRODUCT-CCC')],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true
        }
      )
    };
  });

  describe('Hangers Selectors', () => {
    it('getAllHangers() should return the list of Hangers', () => {
      const results = HangersSelectors.getAllHangers(state);
      const selId = getHangersId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = HangersSelectors.getSelected(state);
      const selId = getHangersId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getHangersLoaded() should return the current 'loaded' status", () => {
      const result = HangersSelectors.getHangersLoaded(state);

      expect(result).toBe(true);
    });

    it("getHangersError() should return the current 'error' state", () => {
      const result = HangersSelectors.getHangersError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
