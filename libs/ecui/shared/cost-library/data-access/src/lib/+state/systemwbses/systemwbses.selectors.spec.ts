import { SystemwbsesPartialState,  SYSTEMWBSES_FEATURE_KEY } from './systemwbses.reducer';
import { systemwbsesQuery } from './systemwbses.selectors';
//import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';
import { WbsTypeDto, WbsTypeClients, WbsDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// TODO: Fix it
describe('Systemwbses Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSystemwbsesId = it => it['id'];

  let storeState: SystemwbsesPartialState;
  // tslint:disable-next-line: prefer-const
  let sampleWbses: WbsDto[];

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
      createdById: string,
      created: Date,
      isOnline: boolean,
      wbses: WbsDto[],
      lastModifiedBy: string,
      lastModifiedById: string,
      wbsHierarchyId: string,
      isDefault: boolean,
      wbsTypeClient: WbsTypeClients,
      clientId: string
    ): WbsTypeDto => ({
      id, name, code, isJobCostCategory, order, parentWorkBreakDownTypeId, rootWorkBreakDownTypeId, wbses, lastModified, createdBy, createdById, created, isOnline, lastModifiedBy, lastModifiedById, wbsHierarchyId,isDefault,
      wbsTypeClient, clientId
    });

    storeState = {
      systemwbses: {
        wbsTypeList: [createSystemwbses('PRODUCT-AAA', 'PRODUCT-A', '111', false, 1, null, null, new Date(), 'x', 'x', new Date(), false, sampleWbses, 'y', 'y', '1',true, WbsTypeClients.system, undefined),
        ], error: ERROR_MSG,
        loaded: true,
        updated: undefined,
        selectedWbsTypes: undefined,
        deletedWbsTypeId: undefined
      }
    };
  });

  it('getAllSystemwbses() should return the list of Systemwbses', () => {
    // For some reason, results=[[], [], []], hence wrong selId
    let results = systemwbsesQuery.getAllSystemwbses(storeState);
    const selId = getSystemwbsesId(results[0]);

    expect(results.length).toBe(1);
    expect(selId).toBe('PRODUCT-AAA');

    storeState = {
      systemwbses: {
        ...storeState.systemwbses,
        loaded: false
      }
    }

    results = systemwbsesQuery.getAllSystemwbses(storeState);
    expect(results.length).toBe(0);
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

  it("getSelectedWbsTypes() should return the current 'selectedWbsTypes' storeState", () => {
    let result = systemwbsesQuery.getSelectedWbsTypes(storeState);
    expect(result).toBeUndefined();
    const wbsType: WbsTypeDto = new WbsTypeDto();
    storeState = {
      systemwbses: {
        ...storeState.systemwbses,
        selectedWbsTypes: [wbsType]
      }
    }
    result = systemwbsesQuery.getSelectedWbsTypes(storeState);
    expect(result[0]).toBe(wbsType);
  });

  it("getUpdateError() should return the current 'updateError' storeState", () => {
    let result = systemwbsesQuery.getUpdateError(storeState);
    expect(result).toBeUndefined();
    const wbsType: WbsTypeDto = new WbsTypeDto();
    storeState = {
      systemwbses: {
        ...storeState.systemwbses,
        updateError: 'Error'
      }
    }
    result = systemwbsesQuery.getUpdateError(storeState);
    expect(result).toBe('Error');
  });

  it("getItemsImported() should return the current 'itemsImported' status", () => {
    const result = systemwbsesQuery.getItemsImported(storeState);
    expect(result).toBeUndefined();
  });
});
