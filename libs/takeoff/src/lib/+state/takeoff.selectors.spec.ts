import { takeoffQuery } from './takeoff.selectors';

describe('Takeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getTakeoffId = it => it['id'];
//todo this needs to be typed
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
        runActive: true,
        runValid: true,
        newRun: {
          id: 'newRun',
          takeoffId: 'takeoffId'
        },
        loaded: true,
        isThicksheetCollapsed: false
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


    it("getRunActive() should return the current 'runActive' storeState", () => {
      const result = takeoffQuery.getRunActive(storeState);

      expect(result).toBe(true);
    });

    it("getRunValid() should return the current 'runValid' storeState", () => {
      const result = takeoffQuery.getRunValid(storeState);

      expect(result).toBe(true);
    });

    it("getIsThicksheetCollapsed() should return the current 'isThicksheetCollapsed' storeState", () => {
      const result = takeoffQuery.getIsThicksheetCollapsed(storeState);

      expect(result).toBe(false);
    });
  });
});
