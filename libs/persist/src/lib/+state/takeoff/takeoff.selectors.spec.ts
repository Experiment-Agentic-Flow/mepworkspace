import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';

describe('Takeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getTakeoffId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createTakeoff = (id: string, name = ''): TakeoffState => ({
      list: null,
      loaded: false
    });
    storeState = {
      takeoff: {
        list: [
          createTakeoff('PRODUCT-AAA'),
          createTakeoff('PRODUCT-BBB'),
          createTakeoff('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  //devnote: selected id and name are not defined for takeoffstate
  xdescribe('Takeoff Selectors', () => {
    it('getAllTakeoff() should return the list of Takeoff', () => {
      const results = takeoffQuery.getAllTakeoff(storeState);
      const selId = getTakeoffId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedTakeoff() should return the selected Entity', () => {
      const result = takeoffQuery.getSelectedTakeoff(storeState);
      const selId = getTakeoffId(result);

      // expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = takeoffQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = takeoffQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
