import { wbsQuery } from './wbs.selectors';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsState } from './wbs.reducer';

describe('Wbs Selectors', () => {
  let storeState: {
    workBreakdownStructures: WbsState;
  };
  const wbsReferenceDataStub: WbsReferenceData[] = [
    {
      forestId: 'testForest',
      id: '1234',
      industry: DiscriminatorIndustry.Electrical,
      region: 'US',
      treeId: '1',
      treeName: 'FirstTestTree'
    },
    {
      forestId: 'testForest2',
      id: '4567',
      industry: DiscriminatorIndustry.Mechanical,
      region: 'US',
      treeId: '3',
      treeName: 'Work Breakdown'
    }
  ];
  beforeEach(() => {
    storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: wbsReferenceDataStub,
        customerReferenceTreeId: 'testTreeId',
        nodes: [<any>{ nodeName: 'testNode' }]
      }
    };
  });

  it('getAllWbsReferenceData should return the current wbsReferenceDataList', () => {
    const result = wbsQuery.getAllWbsReferenceData(storeState);
    expect(result).toEqual(wbsReferenceDataStub);
  });

  it('getWbsByRegionIndustryName should return null when a tree is not found by provided region, industry and treeName', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {
        customerHasWbsForest: false
      }
    };
    const result = wbsQuery.getWbsByRegionIndustryName(emptyRefDataState, {
      region: 'UK',
      industry: 'Electrical',
      treeName: 'testTree'
    });
    expect(result).toBeNull();
  });

  it('getWbsByRegionIndustryName should return a WbsReferenceData object by provided region, industry and treeName', () => {
    const treeName = 'Work Breakdown';
    const result = wbsQuery.getWbsByRegionIndustryName(storeState, {
      region: 'US',
      industry: 'Mechanical',
      treeName: treeName
    });

    expect(result).toBeTruthy();
    expect(result.treeName).toEqual(treeName);
    expect(result.forestId).toEqual('testForest2');
    expect(result.id).toEqual('4567');
  });

  it('getReferenceDataTreeId should return the current wbsReferenceDataList', () => {
    const result = wbsQuery.getReferenceDataTreeId(storeState);
    expect(result).toEqual('testTreeId');
  });

  it('getNodes should return the nodes from state', () => {
    const result = wbsQuery.getNodes(storeState);
    expect(result).toEqual([<any>{ nodeName: 'testNode' }]);
  });
});
