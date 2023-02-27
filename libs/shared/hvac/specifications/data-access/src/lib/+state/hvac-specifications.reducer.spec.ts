import { HvacSpecificationsState, hvacSpecificationsReducer, reducer, initialState } from './hvac-specifications.reducer';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacSpecifications Reducer', () => {
  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null
    };

    const shops: Shop[] = [
      { "shopId": "shop1Id", "name": "Shop 1" },
      { "shopId": "shop2Id", "name": "Shop 2" },
    ];

    const action = HvacSpecificationsActions.shopSelectedSuccess("Shop 1", shops);
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.selectedShopId).toEqual("Shop 1 Shop Id");
    expect(result.shops).toEqual(shops); //TODO remove shops
  });

  it('should set metals on loadMetalsSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null
    };

    const metals: Metal[] = [
      { metalId: 'metalId1', name: 'Metal 1'},
      { metalId: 'metalId2', name: 'Metal 2'},
    ];

    const action = HvacSpecificationsActions.loadMetalsSuccess({metals});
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
