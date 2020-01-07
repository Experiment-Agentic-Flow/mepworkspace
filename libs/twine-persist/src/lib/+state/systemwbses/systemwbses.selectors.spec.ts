import { WbsTypeEntities, SystemwbsesPartialState, WbsTypeEntity, WbsEntities, SYSTEMWBSES_FEATURE_KEY } from './systemwbses.reducer';
import { systemwbsesQuery } from './systemwbses.selectors';

// TODO: Fix it
describe('Systemwbses Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSystemwbsesId = it => it['id'];

  let storeState: SystemwbsesPartialState;
  let sampleWbses: WbsEntities;

  beforeEach(() => {
    const createSystemwbses = (
      id: string,
      name = '',
      code: string,
      isJobCostCategory: boolean,
      order: number,
      parentWorkBreakDownTypeId: string,
      rootWorkBreakDownTypeId: string,
      lastModified: Date,
      createdBy: string,
      created: Date,
      isOnline: boolean,
      wbses: WbsEntities,
      lastModifiedBy: string,
      wbsHierarchyId: string
    ): WbsTypeEntity => ({
       id, name, code, isJobCostCategory, order, parentWorkBreakDownTypeId, rootWorkBreakDownTypeId, wbses,lastModified,createdBy,created,isOnline, lastModifiedBy, wbsHierarchyId
    });

    storeState = {
      systemwbses: {
        wbsTypeList: [createSystemwbses('PRODUCT-AAA', 'PRODUCT-A', '111', false, 1, null, null, new Date(),'x',new Date(),false, sampleWbses, 'y', '1'),
      ],error: ERROR_MSG,
        loaded: true,
        updated: undefined,
        selectedWbsTypes: undefined,
        deletedWbsTypeId: undefined
      }
    };
  });

  describe('Systemwbses Selectors', () => {
    it('getAllSystemwbses() should return the list of Systemwbses', () => {
      // For some reason, results=[[], [], []], hence wrong selId
      const results = systemwbsesQuery.getAllSystemwbses(storeState);
      const selId = getSystemwbsesId(results[0]);

      expect(results.length).toBe(1);
      expect(selId).toBe('PRODUCT-AAA');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = systemwbsesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = systemwbsesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getUpdated() should return the current 'updated' storeState", () => {
      let result = systemwbsesQuery.getUpdated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        systemwbses: {
          ...storeState.systemwbses,
          updated: storeState.systemwbses.wbsTypeList[0]
        }
      }
      result = systemwbsesQuery.getUpdated(storeState);
      expect(result.id).toBe('PRODUCT-AAA');
    });

    it("getDeletedWbsType() should return the current 'deletedWbsTypeId' storeState", () => {
      let result = systemwbsesQuery.getDeletedWbsType(storeState);
      expect(result).toBeUndefined();
      storeState = {
        systemwbses: {
          ...storeState.systemwbses,
          deletedWbsTypeId: storeState.systemwbses.wbsTypeList[0].id
        }
      }
      result = systemwbsesQuery.getDeletedWbsType(storeState);
      expect(result).toBe('PRODUCT-AAA');
    });
  });
});
