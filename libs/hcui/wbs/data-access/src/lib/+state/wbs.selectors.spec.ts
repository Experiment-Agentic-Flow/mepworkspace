import { wbsQuery } from './wbs.selectors';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from './../models/wbsReferenceData';

describe('Wbs Selectors', () => {
  let storeState: any = null;
  const dummyWbsReferenceData: WbsReferenceData[] = [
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
        wbsReferenceData: dummyWbsReferenceData
      }
    };
  });

  it('getWbsReferenceData should return the current wbsReferenceData', () => {
    const result = wbsQuery.getWbsReferenceData(storeState);
    expect(result).toEqual(dummyWbsReferenceData);
  });

  it('getWbsTree should return ', () => {
    const result = wbsQuery.getReferenceDataTree('Work Breakdown');
    console.log(result);
    expect(result).toBeTruthy();
  });
});
