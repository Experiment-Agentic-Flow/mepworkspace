import { DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { projectsQuery } from './projects.selectors';

describe('SharedProjectsDesktopUiProjects Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      projects: {
        myDistributors: [],
      },
    };
  });
  describe('DistributorManagement Selectors', () => {
    it('getApprovedDistributors() should return the approved distributors', () => {
      const distributors = [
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
      ] as MyDistributor[];

      const result = projectsQuery.getApprovedDistributors({
        ...storeState,
        projects: {
          ...storeState.projects,
          myDistributors: [...distributors],
        },
      });

      expect(result).toEqual([distributors[2]]);
    });
  });
});
