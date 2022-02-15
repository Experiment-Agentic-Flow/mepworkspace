import { BomModel } from '@hcworkspace/cxui/procurement-projects/model';
import { DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { myProjectsQuery } from './projects.selectors';

describe('CxuiProjects Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      projects: {
        myDistributors: [],
        bomList: [],
      },
    };
  });
  describe('DistributorManagement Selectors', () => {
    it('getApprovedDistributors() should return the approved distributors', () => {
      const distributors = <MyDistributor[]>[
        {
          distributorId: '1',
          name: 'Distributor one',
          status: DistributorStatus.Available,
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
          status: DistributorStatus.Rejected,
        },
        {
          distributorId: '3',
          distributorName: 'Distributor three',
          status: DistributorStatus.Approved,
        },
      ];

      const result = myProjectsQuery.getApprovedDistributors({
        ...storeState,
        projects: {
          ...storeState.projects,
          myDistributors: [...distributors],
        },
      });

      expect(result).toEqual([distributors[2]]);
    });
  });
  
  it('getBoms() should return the boms', () => {
    const dummyBoms = <BomModel[]>[
      {
        bomName: 'test BOM',
        bomDescription: 'Description of the test BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
    ];

    storeState.projects.boms = dummyBoms;
    const result = myProjectsQuery.getBoms(storeState);

    expect(result).toEqual(dummyBoms);
  });
});
