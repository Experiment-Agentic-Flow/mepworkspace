import { WbsTypeEntity, SystemwbsesState, SystemwbsesPartialState } from './systemwbses.reducer';
import { systemwbsesQuery } from './systemwbses.selectors';

describe('Systemwbses Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSystemwbsesId = it => it['id'];

  let storeState: SystemwbsesPartialState;

  beforeEach(() => {
    const createSystemwbses = (
      id: string,
      name = '',
      code: string,
      isJobCostCategory: boolean,
      order: number,
      parentWorkBreakDownTypeId: string,
      hierarchyLevels: number
    ): WbsTypeEntity => ({
      id,
      name: name || `name-${id}`,
      code,
      isJobCostCategory,
      order,
      parentWorkBreakDownTypeId,
      hierarchyLevels
    });
    storeState = {
      systemwbses: {
        wbsTypeList: [
          createSystemwbses('PRODUCT-AAA', 'PRODUCT-A', '111', false, 1, null,1),
          createSystemwbses('PRODUCT-BBB', 'PRODUCT-B', '222', false, 2, null,4),
          createSystemwbses('PRODUCT-CCC', 'PRODUCT-C', '333', false, 3, null,2)
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Systemwbses Selectors', () => {
    it('getAllSystemwbses() should return the list of Systemwbses', () => {
      const results = systemwbsesQuery.getAllSystemwbses(storeState);
      const selId = getSystemwbsesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = systemwbsesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = systemwbsesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
