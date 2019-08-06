import { WbsTypeEntities, SystemwbsesPartialState, WbsTypeEntity } from './systemwbses.reducer';
import { systemwbsesQuery } from './systemwbses.selectors';

// TODO: Fix it
xdescribe('Systemwbses Selectors', () => {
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
      rootWorkBreakDownTypeId: string
    ): WbsTypeEntities => [ {id, name, code, isJobCostCategory, order, parentWorkBreakDownTypeId, rootWorkBreakDownTypeId} ];


    storeState = {
      systemwbses: {
        wbsTypeList: [
          createSystemwbses('PRODUCT-AAA', 'PRODUCT-A', '111', false, 1, null, null),
          createSystemwbses('PRODUCT-BBB', 'PRODUCT-B', '222', false, 2, null, '111'),
          createSystemwbses('PRODUCT-CCC', 'PRODUCT-C', '333', false, 3, null, '111')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Systemwbses Selectors', () => {
    it('getAllSystemwbses() should return the list of Systemwbses', () => {
      // For some reason, results=[[], [], []], hence wrong selId
      const results = systemwbsesQuery.getAllSystemwbses(storeState);
      const tmp = results[1];
      const selId = getSystemwbsesId(tmp[0]);

      expect(results.length).toBe(3);
      expect(tmp.length).toBe(1);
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
