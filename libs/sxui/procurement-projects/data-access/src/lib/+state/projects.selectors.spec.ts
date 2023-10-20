import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { projectsQuery } from './projects.selectors';
import {
  BomLineResponse,
  BomModel,
  CrossReference,
  ErpProjectResponse,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  WorkBreakDown,
} from '@hcworkspace/sxui/procurement-projects/model';

describe('SxuiProjects Selectors', () => {
  let storeState: any = null;
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;
  let mockBomLine: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;

  beforeEach(() => {
    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [
        {
          id: 'orderLine-id',
          isDeleted: false,
          orderId: 'order-id',
          quantity: 1,
        } as OrderLineModel,
      ] as OrderLineModel[],
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'source',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
      supplier: {
        id: 'supplier-id',
        name: 'supplier-name',
        accountNumber: 'account-number',
      } as Supplier,
      workBreakdown: {
        phase: 'phase',
        costCode: 'costCode',
      } as WorkBreakDown,
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1',
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2',
        },
      ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpProjectResponse>;

    storeState = {
      projects: {
        myDistributors: [],
        bomList: [],
        selectedBom: undefined,
        searchOpenedFromBomPage: false,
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

    const mockBoms = {
      itemCount: 1,
      items: dummyBoms,
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomModel>;

    storeState.projects.boms = mockBoms;
    const result = projectsQuery.getBoms(storeState);

    expect(result).toEqual(mockBoms);
  });

  it('getBomsAll() should return the all BOMs', () => {
    const dummyBoms = [
      {
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: 'id-test',
        projectName: 'test project',
      },
    ];

    const mockBoms = {
      itemCount: 1,
      items: dummyBoms,
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    };

    const mockProjects = [{
      id: 'id-test',
      name: 'test project'
    }];

    storeState.projects.boms = mockBoms;
    storeState.projects.projects = mockProjects;
    const result = projectsQuery.getBomsAll(storeState);

    expect(result).toEqual((mockBoms as any));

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

  it('getBomLines() should return the BomLines', () => {
    storeState.projects.bomLines = mockBomLines;
    const result = projectsQuery.getBomLines(storeState);

    expect(result).toEqual(mockBomLines);
    expect(result.items).toEqual(mockBomLines.items);
  });

  it('getSearchOpenedFromState() should return the opened page from BOM state', () => {
    storeState.projects = mockBomLines;
    const result = projectsQuery.getSearchOpenedFromState(storeState);

    expect(result).toEqual(storeState.projects.searchOpenedFromBomPage);
  });

  it('getSelectedBomLines () should return the selectedBomLines', () => {
    storeState.projects.selectedBomLines = ['id-1', 'id-2'];
    const result = projectsQuery.getSelectedBomLines(storeState);

    expect(result).toEqual(['id-1', 'id-2']);
  });
});
