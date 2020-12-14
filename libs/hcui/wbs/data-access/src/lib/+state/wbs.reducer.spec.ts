import { initialState, reducer } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

describe('Wbs Reducer', () => {

  it('should return the initial state state', () => {
    const action = WbsActions.createCustomerWbsForest("testForestId");
    const newState = reducer(initialState, action);

    expect(newState).toEqual(initialState);
  });

  it('should set isCustomerWbsForestCreated to true on createCustomerForestWbsSuccess', () => {

    const treeResponse: WbsTreeResponse = <any> {
      forestId: "testForestId"
    };
    const action = WbsActions.createCustomerForestWbsSuccess(treeResponse);
    const newState = reducer(initialState, action);

    expect(newState.isCustomerWbsForestCreated).toEqual(true);
  });
  
  describe('an unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
