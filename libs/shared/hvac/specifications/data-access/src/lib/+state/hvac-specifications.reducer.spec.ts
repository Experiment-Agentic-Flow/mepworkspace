import { HvacSpecificationsState, hvacSpecificationsReducer, reducer, initialState } from './hvac-specifications.reducer';
import { shopSelectedSuccess } from './hvac-specifications.actions';

describe('HvacSpecifications Reducer', () => {
  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacSpecificationsState = <any>{
      termsOfService: null
    };

    const action = shopSelectedSuccess({selectedShopId : 'Shop 1'});
    const result: HvacSpecificationsState = hvacSpecificationsReducer(previousState, action);

    expect(result.selectedShopId).toEqual('Shop 1');
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
