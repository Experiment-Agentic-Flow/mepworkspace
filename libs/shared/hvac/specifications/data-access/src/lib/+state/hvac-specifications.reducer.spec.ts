import { HvacSpecificationsState, hvacSpecificationsReducer, reducer, initialState } from './hvac-specifications.reducer';
import { shopSelectedSuccess, loadMetalsSuccess } from './hvac-specifications.actions';
import { Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacSpecifications Reducer', () => {
  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null
    };

    const action = shopSelectedSuccess({selectedShopId : 'Shop 1'});
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.selectedShopId).toEqual('Shop 1');
  });

  it('should set metals on loadMetalsSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null
    };

    const metals: Metal[] = [
      { metalId: 'metalId1', name: 'Metal 1'},
      { metalId: 'metalId2', name: 'Metal 2'},
    ];

    const action = loadMetalsSuccess({metals});
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.metals[0].name).toEqual('Metal 1');
    expect(result.metals).toEqual(metals);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
