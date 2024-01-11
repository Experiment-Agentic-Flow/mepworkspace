import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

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

  beforeEach(() => {
    initialState = {
      distributors: [],
      myDistributors: undefined,
      erpVendors: undefined,
      selectedRelationshipId: undefined
    };
  });

  describe('loadMyDistributor', () => {
    it('should reset to initial state when starting to load my distributors', () => {
      const myDistributors: Paginated<MyDistributor> = <any>{
        items: [
          { distributorId: '1' }
        ],
      }
      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: myDistributors
        },
        DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1})
      );

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadMyDistributorsSuccess', () => {
    it('should load MyDistributors successfully', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
        items: [
          {
            distributorId: '1',
            name: 'Distributor one',
          },
          {
            distributorId: '2',
            name: 'Distributor two',
          },
        ],
        pageNumber: 1,
        pageSize: 1,
        itemCount: 3,
        totalPages: 1,
        totalItems: 3
      };

      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors })
      );

      expect(newState.myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('distributorDeleted', () => {
    it('should remove distributor', () => {
      const myDistributors: Paginated<MyDistributor> = <any>{
        items: [
          {
            relationshipId: '1',
            name: 'Distributor one',
          },
          {
            relationshipId: '2',
            name: 'Distributor two',
          },
        ],
      }

      const newState = distributorManagementReducer(
        {
          ...initialState,
          myDistributors: myDistributors,
        },
        DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: '1' })
      );

      expect(newState.distributors).toEqual(<MyDistributor[]>[
        {
          relationshipId: '2',
          name: 'Distributor two',
        },
      ]);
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
