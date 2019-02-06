import { CloseoutState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LaborTotals } from './models/laborTotals';

describe('Closeout Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCloseoutId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCloseout = (id: string): LaborTotals => ({
      id
    });
    storeState = {
      closeout: {
        laborTotals: createCloseout('PRODUCT-AAA'),
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        laborTotalsLoaded: true
      }
    };
  });

  describe('Closeout Selectors', () => {
    it('getAllCloseout() should return the list of Closeout', () => {
      const results = closeoutQuery.getAllLaborTotals(storeState);

      expect(results.id).toBe('PRODUCT-AAA');
    });


    it("getLoaded() should return the current 'loaded' status", () => {
      const result = closeoutQuery.getLoadedLaborTotals(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = closeoutQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
