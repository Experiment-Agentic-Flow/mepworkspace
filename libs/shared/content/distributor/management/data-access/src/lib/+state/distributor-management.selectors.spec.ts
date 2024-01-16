import { DistributorResponse, ErpVendorResponse, Paginated, RelationshipResponse, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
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

  const mockRelationships = {
    items: [
      {
        id: '1',
        distributor: {
          id: 'distributor-id-1',
          name: 'Distributor one',
        },
        status: RelationshipStatus.Available,
      },
      {
        distributorId: '2',
        distributor: {
          id: 'distributor-id-2',
          name: 'Distributor two',
        },
        status: RelationshipStatus.Rejected,
      },
      {
        distributorId: '3',
        distributor: {
          id: 'distributor-id-3',
          name: 'Distributor three',
        },
        status: RelationshipStatus.Approved,
      },
    ],
    pageNumber: 1,
    pageSize: 1,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3
  } as Paginated<RelationshipResponse>;

  const mockDistributor = {
    id: '1',
    name: 'Distributor test',
    branchName: 'Branch name',
    phone: '123456789',
    address: {
      address1: 'address1',
      address2: 'address2',
      city: 'city',
      stateProvince: 'state',
      postalCode: 'postalCode',
      country: 'country'
    }
  } as DistributorResponse;

  beforeEach(() => {
    storeState = {
      distributorManagement: {
        relationships: undefined,
        distributor: undefined,
        isDeleteDistributorSuccess: false,
        isDeleteDistributorFailed: false,
      },
    };
  });

  it('getRelationships() should return the relationships', () => {
    const result = distributorManagementQuery.getRelationships({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        relationships: mockRelationships,
      },
    });

    expect(result).toEqual(mockRelationships);
  });

  it('getDistributor() should return the distributor', () => {
    const result = distributorManagementQuery.getDistributor({
      ...storeState,
      distributorManagement: {
        ...storeState.distributorManagement,
        distributor: mockDistributor,
      },
    });

    expect(result).toEqual(mockDistributor);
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
