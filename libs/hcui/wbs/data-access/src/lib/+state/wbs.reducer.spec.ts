import { initialState, reducer } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

describe('Wbs Reducer', () => {
  it('should set isCustomerWbsForestCreated to true on createCustomerForestWbsSuccess', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId'
    };
    const action = WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse });
    const newState = reducer(initialState, action);

    expect(newState.isCustomerWbsForestCreated).toEqual(true);
  });
});
