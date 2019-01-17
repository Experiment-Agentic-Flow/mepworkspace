import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';

fdescribe('Takeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getTakeoffId = it => it['id'];

  let storeState;

  beforeEach(() => {
    storeState = {
      takeoff: {
        list: [
          {id: 'PRODUCT-AAA', name: '' },
          {id: 'PRODUCT-BBB', name: '' },
          {id: 'PRODUCT-CCC', name: '' }
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  //devnote: selected id and name are not defined for takeoffstate
  describe('Takeoff Selectors', () => {
    it('getAllTakeoff() should return the list of Takeoff', () => {
      const results = takeoffQuery.getAllTakeoff(storeState);
      const selId = getTakeoffId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedTakeoff() should return the selected Entity', () => {
      const result = takeoffQuery.getSelectedTakeoff(storeState);
      const selId = getTakeoffId(result);

       expect(selId).toBe('PRODUCT-BBB');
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
