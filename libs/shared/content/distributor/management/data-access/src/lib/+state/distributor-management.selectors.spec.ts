import { DistributorStatus, ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { distributorManagementQuery } from './distributor-management.selectors';

describe('DistributorManagement Selectors', () => {
  let storeState: any = null;

  const mockErpVendorsResponse = {
    itemCount: 2,
    items: [
      {
        name: 'erpVendorName-1',
        erpVendorCode: 'erpVendorCode-1'
      },
      {
        name: 'erpVendorName-2',
        erpVendorCode: 'erpVendorCode-2'
      }
  ] as ErpVendorResponse[],
    pageNumber: 1,
    pageSize: 2,
    totalItems: 2,
    totalPages: 1
  } as Paginated<ErpVendorResponse>;

  const mockDistributors = {
    items: [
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
    ],
    pageNumber: 1,
    pageSize: 1,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3
  } as Paginated<MyDistributor>;

  beforeEach(() => {
    storeState = {
      distributorManagement: {
        myDistributors: [],
        distributors: <any>{},
        isDeleteDistributorSuccess: false,
        isDeleteDistributorFailed: false,
      },
    };
  });

  it('getMyDistributors() should return the distributors', () => {
    const result = distributorManagementQuery.getMyDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: mockDistributors,
      },
    });

    expect(result).toEqual(mockDistributors);
  });

  it('getApprovedDistributors() should return the approved distributors', () => {
    const result = distributorManagementQuery.getApprovedDistributors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        myDistributors: mockDistributors,
      },
    });

    expect(result).toEqual([mockDistributors.items[2]]);
  });

  it('getErpVendors() should return the erpVendors', () => {
    const result = distributorManagementQuery.getErpVendors({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        erpVendors: mockErpVendorsResponse,
      },
    });

    expect(result).toEqual(mockErpVendorsResponse);
  });

  it('getSelectedRelationshipId() should return the selectedRelationshipId', () => {
    const result = distributorManagementQuery.getSelectedRelationshipId({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        selectedRelationshipId: 'id-1',
      },
    });

    expect(result).toEqual('id-1');
  });
});
