import {
  HvacSpecificationsState,
  hvacSpecificationsReducer,
  reducer,
  initialState,
} from './hvac-specifications.reducer';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { Metal } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacSpecifications Reducer', () => {
  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null,
    };

    const action = hvacSpecificationsActions.shopSelectedSuccess({ selectedShopId: 'Shop 1' });
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.selectedShopId).toEqual('Shop 1');
  });

  it('should edit metal on editMetalSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null,
      metals: [
        { metalId: 'metalId1', name: 'Metal 1' },
        { metalId: 'metalId2', name: 'Metal 2' },
      ],
    };

    const metal = { metalId: 'metalId1', name: 'Metal 1 Edited' };

    const action = hvacSpecificationsActions.editMetalSuccess({ payload: metal });
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.metals.find((m) => m.metalId == 'metalId1').name).toEqual('Metal 1 Edited');
    expect(result.metals.find((m) => m.metalId == 'metalId2').name).toEqual('Metal 2');
    expect(result.metals.length).toEqual(2);
  });

  it('should set metals on loadMetalsSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null,
    };

    const metals: Metal[] = [
      { metalId: 'metalId1', name: 'Metal 1' },
      { metalId: 'metalId2', name: 'Metal 2' },
    ];

    const action = hvacSpecificationsActions.loadMetalsSuccess({ metals });
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.metals[0].name).toEqual('Metal 1');
    expect(result.metals).toEqual(metals);
  });

  it('should set selectedMaterialId on setSelectedMaterial', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null,
      selectedMaterialId: null,
    };

    const selectedMaterialId = 'selectedMaterialId';

    const action = hvacSpecificationsActions.setSelectedMaterial({ materialId: selectedMaterialId });
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.selectedMaterialId).toEqual(selectedMaterialId);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
