import { wbsQuery } from './wbs.selectors';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from './../models/wbsReferenceData';

describe('Wbs Selectors', () => {
  let storeState: any = null;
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
      workBreakdownStructures: {
        customerHasWbsForest: false,
        wbsReferenceDataList: wbsReferenceDataStub
      }
    };
  });

  it('getWbsReferenceData should return the current wbsReferenceDataList', () => {
    const result = wbsQuery.getAllWbsReferenceData(storeState);
    expect(result).toEqual(wbsReferenceDataStub);
  });

  it('getWbsTree should return null when a tree is not found by provided treeName', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {
        customerHasWbsForest: false
      }
    };
    const result = wbsQuery.getReferenceDataEntry(emptyRefDataState, { treeName: 'testTree' });
    expect(result).toBeNull();
  });

  it('getWbsTree should return a WbsReferenceData object by provided treeName', () => {
    const treeName = 'Work Breakdown';
    const result = wbsQuery.getReferenceDataEntry(storeState, { treeName: treeName });

    expect(result).toBeTruthy();
    expect(result.treeName).toEqual(treeName);
    expect(result.forestId).toEqual('testForest2');
    expect(result.id).toEqual('4567');
  });
});
