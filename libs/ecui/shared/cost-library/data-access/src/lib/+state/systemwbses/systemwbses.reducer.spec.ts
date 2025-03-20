import { 
  SystemwbsesLoaded, WbsTypeDeleted, ClearWbsTypeError, ClearSelectedWbsTypes, ClearDeletedWbsType, WbsTypeUpdated, WbsTypeCreateError, WbsTypesSelected, 
  WbsTypeDeleteError, WbsTypeUpdateError, ClearWbsTypeUpdateError, ClearUpdatedWbsType, ClearSystemwbsesState, ItemsImported, ItemsImportError, ClearImportedItems, LoadSystemwbses
} from './systemwbses.actions';
import { SystemwbsesState,  initialSystemWbsesState, systemwbsesReducer } from './systemwbses.reducer';
import { WbsItemDto, WbsTypeClients, WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('Systemwbses Reducer', () => {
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
      createdById: string,
      created: Date,
      isOnline: boolean,
      wbses: WbsItemDto[],
      lastModifiedBy: string,
      lastModifiedById: string,
      wbsHierarchyId: string,
      isDefault: boolean,
      wbsTypeClient: WbsTypeClients,
      clientId: string
    ): WbsTypeDto => ({
      id,
      name,
      code,
      isJobCostCategory,
      order,
      parentWorkBreakDownTypeId,
      rootWorkBreakDownTypeId,
      wbses,
      lastModified,
      createdBy,
      createdById,
      created,
      isOnline,
      lastModifiedBy,
      lastModifiedById,
      wbsHierarchyId,
      isDefault,
      wbsTypeClient,
      clientId
    });
  });

  describe('valid Systemwbses actions ', () => {
    it('should set the loading to false', () => {
      const action = new LoadSystemwbses("Parent");
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      expect(result.loaded).toBe(false);
    });

    it('should return set the list of known Systemwbses', () => {
      const systemWbses = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new SystemwbsesLoaded(systemWbses);
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const selId: string = getSystemwbsesId(result.wbsTypeList[1]);

      expect(result.loaded).toBe(true);
      expect(result.wbsTypeList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = systemwbsesReducer(undefined, action);

      expect(result).toBe(initialSystemWbsesState);
    });
  });

  describe('crud operation', () => {
    it('should check system wbs deleted', () => {
      const systemWbses = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new SystemwbsesLoaded(systemWbses);
      const loadResult: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const selWbs = loadResult.wbsTypeList[1];

      const deletedAction = new WbsTypeDeleted(selWbs.id);
      const result: SystemwbsesState = systemwbsesReducer(loadResult, deletedAction);
      expect(result.wbsTypeList[1]).toBeFalsy();
    });

    it('should check system wbs edited', () => {
      const systemWbses = [createSystemwbses('PRODUCT-AAA', 'wbsItem 1'), createSystemwbses('PRODUCT-zzz', 'wbsItem 2')];
      const action = new SystemwbsesLoaded(systemWbses);
      const loadResult: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const index = systemWbses.find(i => i.id === 'PRODUCT-AAA')

      const updatedAction = new WbsTypeUpdated(index);
      const result: SystemwbsesState = systemwbsesReducer(loadResult, updatedAction);
      expect(result.wbsTypeList.length).toBe(2);
    });

    it('should check deleted wbs type errors', () => {
      const action = new WbsTypeDeleteError({ id: 'PRODUCT-AAA', message: 'Delete System Wbs Error', type: 'delete' });
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      expect(result.error).toBeDefined();
      expect(result.error.id).toBe('PRODUCT-AAA');
      expect(result.error.message).toBe('Delete System Wbs Error');
      expect(result.error.type).toBe('delete');
    });

    it('should check created wbs type errors', () => {
      const action = new WbsTypeCreateError({ id: 'PRODUCT-AAA', message: 'Create System Wbs Error', type: 'create' });
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      expect(result.error).toBeDefined();
      expect(result.error.id).toBe('PRODUCT-AAA');
      expect(result.error.message).toBe('Create System Wbs Error');
      expect(result.error.type).toBe('create');
    });

    it('should check updated wbs type errors and clear update error', () => {
      const action = new WbsTypeUpdateError({ id: 'PRODUCT-AAA', message: 'Update System Wbs Error', type: 'update' });
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      expect(result.updateError).toBeDefined();
      expect(result.updateError.id).toBe('PRODUCT-AAA');
      expect(result.updateError.message).toBe('Update System Wbs Error');
      expect(result.updateError.type).toBe('update');

      const clearAction = new ClearWbsTypeUpdateError();
      const clearResult: SystemwbsesState = systemwbsesReducer(result, clearAction);
      expect(clearResult.updateError).toBeNull();
    });

    it('should select the wbs type', () => {
      const systemWbsItems = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const index = systemWbsItems.find(i => i.id === 'PRODUCT-AAA')
      const action = new WbsTypesSelected(index);
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result.selectedWbsTypes).toBe(index);
    });
  });

  describe('clear wbs items', () => {
    it('should clear the selected wbs types', () => {
      const systemWbsItems = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new ClearSelectedWbsTypes();
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result.selectedWbsTypes).toBe(null);
    });

    it('should clear the wbs types error', () => {
      const wbsItems = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new ClearWbsTypeError();
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result.error).toBe(null);
    });
    it('should clear the deleted wbs types', () => {
      const wbsItems = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new ClearDeletedWbsType();
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result.deletedWbsTypeId).toBe(undefined);
    });

    it('should clear the updated wbs types', () => {
      const systemWbses = [createSystemwbses('PRODUCT-AAA', 'wbsItem 1'), createSystemwbses('PRODUCT-zzz', 'wbsItem 2')];
      const action = new SystemwbsesLoaded(systemWbses);
      const loadResult: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const wbsType = systemWbses.find(i => i.id === 'PRODUCT-AAA')

      const updatedAction = new WbsTypeUpdated(wbsType);
      const updatedResult: SystemwbsesState = systemwbsesReducer(loadResult, updatedAction);
      expect(updatedResult.updated.id).toBe(wbsType.id);

      const clearUpdatedAction = new ClearUpdatedWbsType();
      const clearUpdatedResult: SystemwbsesState = systemwbsesReducer(updatedResult, clearUpdatedAction);
      expect(clearUpdatedResult.updated).toBeUndefined();
    });
    it('should clear the system wbs state', () => {
      const action = new ClearSystemwbsesState();
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      expect(result.loaded).toBeFalsy();
    });

    it('should check items imported', () => {
      expect(systemwbsesReducer(initialSystemWbsesState, new ItemsImported(true)).itemsImported).toBeTruthy();
      expect(systemwbsesReducer(initialSystemWbsesState, new ItemsImportError('error')).error).toBe('error');
      expect(systemwbsesReducer(initialSystemWbsesState, new ClearImportedItems()).itemsImported).toBeUndefined();
    });
  });
});
