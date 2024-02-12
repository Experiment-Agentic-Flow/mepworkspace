import { MyDistributorsState, distributorManagementReducer } from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';
import { ContactResponse, ErpVendorResponse, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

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

  const mockContacts = {
    itemCount: 1,
    items: [
      {
        id: 'contact-1',
        relationshipId: 'relationshipId-1',
        email: 'email-1',
      },
    ] as ContactResponse[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1,
  } as Paginated<ContactResponse>;

  beforeEach(() => {
    initialState = {
      relationships: undefined,
      erpVendors: undefined,
      selectedRelationship: undefined,
      contacts: undefined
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

  describe('selectedRelationship', () => {
    it('should get selectedRelationship from state', () => {
      const selectedRelationship = {id: 'id-1', erpVendorCode: '1234'};
      const newState = distributorManagementReducer(
        {
          ...initialState,
          selectedRelationship: selectedRelationship
        },
        DistributorManagementActions.selectedRelationship({ selectedRelationship: selectedRelationship })
      );

      expect(newState.selectedRelationship).toEqual(selectedRelationship);
    });

    it('should set selectedRelationship to undefined when relationship was updated', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          selectedRelationship: { id: 'id-1', erpVendorCode: '1234' }
        },
        DistributorManagementActions.updateRelationshipSuccess()
      );

      expect(newState.selectedRelationship).toEqual(undefined);
    });
  });

  describe('loadContacts', () => {
    it('should reset to initial state when starting to load contacts', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          contacts: mockContacts
        },
        DistributorManagementActions.loadContacts({pageNumber: 1, pageSize: 1, distributorId: ''})
      );

      expect(newState).toEqual(initialState);
      expect(newState.contacts).toEqual(undefined);
    });
  });

  describe('loadContactsSuccess', () => {
    it('should load contacts successfully', () => {
      const newState = distributorManagementReducer(
        initialState,
        DistributorManagementActions.loadContactsSuccess({ contacts: mockContacts })
      );

      expect(newState.contacts).toEqual(mockContacts);
    });
  });

  describe('deleteContact', () => {
    it('should remove contact', () => {
      const newState = distributorManagementReducer(
        {
          ...initialState,
          contacts: mockContacts,
        },
        DistributorManagementActions.deleteContactSuccess({ contactId: 'contact-1' })
      );

      expect(newState.contacts.items).toEqual([]);
      expect(newState.contacts.itemCount).toEqual(0);
      expect(newState.contacts.totalItems).toEqual(0);
    });
  });
});
