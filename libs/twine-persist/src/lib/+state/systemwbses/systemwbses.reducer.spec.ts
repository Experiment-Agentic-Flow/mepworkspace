import { SystemwbsesLoaded } from './systemwbses.actions';
import { SystemwbsesState, WbsTypeEntity, initialSystemWbsesState, systemwbsesReducer, WbsEntities } from './systemwbses.reducer';

xdescribe('Systemwbses Reducer', () => {
  const getSystemwbsesId = it => it['id'];
  let createSystemwbses;

  beforeEach(() => {
    createSystemwbses = (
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
      id,
      name: name || `name-${id}`,
      code,
      isJobCostCategory,
      order,
      parentWorkBreakDownTypeId,
      rootWorkBreakDownTypeId,
      wbses,
      lastModified,
      createdBy,
      created,
      isOnline,
      lastModifiedBy,
      wbsHierarchyId
    });
  });

  xdescribe('valid Systemwbses actions ', () => {
    it('should return set the list of known Systemwbses', () => {
      const systemwbsess = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new SystemwbsesLoaded(systemwbsess);
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const selId: string = getSystemwbsesId(result.wbsTypeList[1]);

      expect(result.loaded).toBe(true);
      expect(result.wbsTypeList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

 xdescribe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result).toBe(initialSystemWbsesState);
    });
  });
});
