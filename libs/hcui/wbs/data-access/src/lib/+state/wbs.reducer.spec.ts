import { initialState, reducer } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('Wbs Reducer', () => {
  it('should set isCustomerWbsForestCreated to true on createCustomerForestWbsSuccess', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId'
    };
    const action = WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse });
    const newState = reducer(initialState, action);

    expect(newState.customerHasWbsForest).toEqual(true);
  });

  it('should load wbsReferenceData with loadReferenceDataSuccess action payload', () => {
    const wbsReferenceDataResponse: WbsReferenceData[] = [
      {
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      }
    ];
    const action = WbsActions.loadWbsReferenceDataSuccess(wbsReferenceDataResponse);
    const newState = reducer(initialState, action);

    expect(newState.wbsReferenceDataList).toEqual(wbsReferenceDataResponse);
  });
});
