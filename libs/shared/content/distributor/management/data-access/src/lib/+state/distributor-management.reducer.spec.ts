import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorResponse, ErpVendorResponse, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagement Reducer', () => {
  let initialState: MyDistributorsState;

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
    initialState = {
      relationships: undefined,
      distributor: undefined,
      erpVendors: undefined,
      selectedRelationshipId: undefined
    };
  });

  describe('loadRelationships', () => {
    it('should reset to initial state when starting to load relationships', () => {
      const relationships: Paginated<RelationshipResponse> = <any>{
        items: [
          { id: '1', distributor: { id: 'distributor-id', name: 'distributor one' } }
        ],
      }
      const newState = distributorManagementReducer(
        {
          ...initialState,
          relationships: relationships
        },
        DistributorManagementActions.loadRelationships({pageNumber: 1, pageSize: 1, status: ''})
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadRelationshipsSuccess', () => {
    it('should load relationships successfully', () => {
      const dummyRelationships: Paginated<RelationshipResponse> = <any>{
        items: [
          {
            id: '1',
            distributor: {
              id: 'distributor-id-1',
              name: 'Distributor one'
            }
          },
          {
            id: '2',
            distributor: {
              id: 'distributor-id-2',
              name: 'Distributor two'
            }
          },
        ],
        pageNumber: 1,
        pageSize: 1,
        itemCount: 2,
        totalPages: 1,
        totalItems: 2
      };

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadRelationshipsSuccess({ relationships: dummyRelationships })
      );

      expect(newState.relationships).toEqual(dummyRelationships);
    });
  });

  describe('relationshipDeleted', () => {
    it('should remove relationship', () => {
      const relationships: Paginated<RelationshipResponse> = <any>{
        items: [
          {
            id: '1',
            distributor: {
              id: 'distributor-id-1',
              name: 'Distributor one'
            }
          },
          {
            id: '2',
            distributor: {
              id: 'distributor-id-2',
              name: 'Distributor two'
            }
          },
        ],
      }

      const newState = distributorManagementReducer(
        {
          ...initialState,
          relationships: relationships,
        },
        DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: '1' })
      );

      expect(newState.relationships).toEqual(
        {
          items: [
            {
              id: '2',
              distributor: {
                id: 'distributor-id-2',
                name: 'Distributor two'
              }
            }
          ]
        } as Paginated<RelationshipResponse>
      );
    });
  });

  describe('loadDistributor', () => {
    it('should clear the distributor object on loadDistributor action', () => {
      const action = DistributorManagementActions.loadDistributor({ distributorId: '1' });

      const result = distributorManagementReducer(
        {
          ...initialState,
          distributor: mockDistributor,
        },
        action
      );

      expect(result.distributor).toEqual(undefined);
    });

    it('Should set distributor object on loadDistributorSuccess acction', () => {
      const initialState = {
        distributor: undefined,
      };

      const action = DistributorManagementActions.loadDistributorSuccess({ distributor: mockDistributor });
      const result = distributorManagementReducer(initialState as any, action);

      expect(result.distributor).toEqual(mockDistributor);
    });
  });

  describe('loadErpVendors', () => {
    it('should clear the erpVendors object on loadErpVendors action', () => {
      const action = DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 1 });

      const result = distributorManagementReducer(
        {
          ...initialState,
          erpVendors: mockErpVendorsResponse,
        },
        action
      );

      expect(result.erpVendors).toEqual(undefined);
    });

    it('Should set erpVendors on loadErpVendorsSuccess acction', () => {
      const initialState = {
        erpVendors: undefined,
      };

      const action = DistributorManagementActions.loadErpVendorsSuccess({ erpVendors: mockErpVendorsResponse });
      const result = distributorManagementReducer(initialState as any, action);

      expect(result.erpVendors.items.length).toEqual(2);
      expect(result.erpVendors.itemCount).toEqual(2);
      expect(result.erpVendors.pageNumber).toEqual(1);
      expect(result.erpVendors.pageSize).toEqual(2);
      expect(result.erpVendors.totalItems).toEqual(2);
      expect(result.erpVendors.totalPages).toEqual(1);

      expect(result.erpVendors).toEqual(mockErpVendorsResponse);
      expect(result.erpVendors.items).toEqual(mockErpVendorsResponse.items);
    });
  });

  describe('selectedRelationshipId', () => {
    it('should get selectedRelationshipId from state', () => {
      const selectedRelationshipId: string = 'id-1';
      const newState = distributorManagementReducer(
        {
          ...initialState,
          selectedRelationshipId: selectedRelationshipId
        },
        DistributorManagementActions.selectedRelationshipId({ selectedRelationshipId: 'id-1' })
      );

      expect(newState.selectedRelationshipId).toEqual('id-1');
    });

    it('should set selectedRelationshipId to undefined when relationship was updated', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          selectedRelationshipId: 'id-1'
        },
        DistributorManagementActions.updateRelationshipSuccess()
      );

      expect(newState.selectedRelationshipId).toEqual(undefined);
    });
  });
});
