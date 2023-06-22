import { BomModel, ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { projectsQuery } from './projects.selectors';

describe('SxuiProjects Selectors', () => {
  let storeState: any = null;
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;

  beforeEach(() => {
    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1'
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2'
        }
    ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1
    } as Paginated<ErpProjectResponse>;

    storeState = {
      projects: {
        myDistributors: [],
        bomList: [],
        selectedBom: undefined,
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

  it('getBoms() should return the BOMs', () => {
    const dummyBoms = [
      {
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
    ] as BomModel[];

    storeState.projects.boms = dummyBoms;
    const result = projectsQuery.getBoms(storeState);

    expect(result).toEqual(dummyBoms);
  });

  it('getBom() should return a bom object', () => {
    const dummyBom = {
      name: 'test BOM',
      description: 'Description of the test BOM',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: null,
    } as BomModel;

    storeState.projects.bom = dummyBom;
    const result = projectsQuery.getBom(storeState);

    expect(result).toEqual(dummyBom);
  });

  it('getSelectedBom() should return the selected BOM', () => {
    storeState.projects.selectedBom = { name: 'selected-bom' };
    const result = projectsQuery.getSelectedBom(storeState);

    expect(result).toEqual(storeState.projects.selectedBom);
  });

  it('getErpProjects() should return the ErpProjects', () => {
    storeState.projects.erpProjects = mockErpProjectsResponse;
    const result = projectsQuery.getErpProjects(storeState);

    expect(result).toEqual(mockErpProjectsResponse);
    expect(result.items).toEqual(mockErpProjectsResponse.items);
  });
});
