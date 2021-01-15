import { initialState, reducer, WbsState } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/shared/ui';

describe('Wbs Reducer', () => {
  it('should set customerForest with forestId on createCustomerForestWbsSuccess', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId'
    };
    const action = WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse });

    const newState = reducer(initialState, action);

    expect(newState.customerForest).toEqual(treeResponse.forestId);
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

  it('should set customerReferenceTreeId with treeId on checkforCustomerWbsForest', () => {
    const treeId = 'testTreeId';
    const action = WbsActions.checkforCustomerWbsForest({ referenceTreeId: treeId });

    const newState = reducer(initialState, action);

    expect(newState.customerReferenceTreeId).toEqual(treeId);
  });

  it('should set customerForest with forestId on customerHasWbsForest', () => {
    const forestId = 'testForestId';
    const action = WbsActions.customerHasWbsForest({ forestId: forestId, referenceTreeId: '' });

    const newState = reducer(initialState, action);

    expect(newState.customerForest).toEqual(forestId);
  });

  it('should clear nodes on loadNodes action', () => {
    const nodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'testNodeName'
      }
    ];
    const initialState: WbsState = <any>{ nodes: nodes };
    const action = WbsActions.loadNodes({ forestId: '', treeId: '' });

    const newState = reducer(initialState, action);

    expect(newState.nodes).toEqual([]);
  });

  it('should load nodes with loadNodesSuccess action payload', () => {
    const nodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'testNodeName'
      }
    ];
    const action = WbsActions.loadNodesSuccess({ payload: nodes });
    const newState = reducer(initialState, action);

    expect(newState.nodes).toEqual(nodes);
  });
});
