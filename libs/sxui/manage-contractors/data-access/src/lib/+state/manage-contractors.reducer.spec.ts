import {
  BatchResponse,
  ContactResponse,
  ContactResponseItem,
  Contractor,
  ContractorResponse,
  DistributorContactModel,
  DistributorResponse,
  Relationship,
  RelationshipResponse
} from '@hcworkspace/sxui/manage-contractors/model';
import * as ManageContractorsActions from './manage-contractors.actions';
import { manageContractorsReducer, ManageContractorsState } from './manage-contractors.reducer';
import { Paginated } from '@hcworkspace/sxui/orders/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import { DistributorUserResponseModel } from '../../../../model/src/lib/models/distributor-user-response.model';
import { MetricsResponseModel } from '@hcworkspace/sxui/manage-contractors/model';

let mockDistributorSummary: DistributorSummary;
let mockContractorSummary: ContractorSummary;
let mockRelationshipResponse: RelationshipResponse;
let mockRelationship: Relationship;
let mockRelationships: Paginated<Relationship>;
let mockDistributors: Paginated<DistributorResponse>;
let mockDistributorResponse: DistributorResponse;
let mockAddressResponse: AddressResponse;
let mockContactResponse: ContactResponse;
let mockContractorResponse: ContractorResponse;
let mockContactResponseItem: ContactResponseItem;
let mockContractorDetails: BatchResponse<ContactResponseItem>;
let mockPriceColumns: Paginated<string>;
let mockMetrics: Paginated<MetricsResponseModel>;
let mockDistributorUser: DistributorUserResponseModel;
let mockDistributorContact: DistributorContactModel;
let mockDistributorUsersResponse: Paginated<DistributorUserResponseModel>;
let mockDistributorContactsResponse: Paginated<DistributorContactModel>;

beforeEach(() => {
  mockDistributorSummary = {
    id: '1',
    name: 'distributorTestName',
    url: 'distributorTestUrl'
  } as DistributorSummary;
  mockContractorSummary = {
    id: '2',
    name: 'contractorTestName',
    url: 'contractorTestUrl'
  } as ContractorSummary;

  mockRelationshipResponse = {
    id: '3',
    distributor: mockDistributorSummary,
    contractor: mockContractorSummary,
    status: 'pending',
    statusUtc: '2020-10-10',
    details: []
  } as RelationshipResponse;

  mockRelationship = {
    relationship: mockRelationshipResponse,
    pricingEnabled: true,
    orderingEnabled: false,
    accountNumber: 12314,
    priceColumn: '100',
    contractorPointOfContact: '12'
  } as Relationship;

  mockRelationships = {
    items: [mockRelationship],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<Relationship>;

  mockPriceColumns = {
    items: ['100', '200'],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<string>;

  mockMetrics = {
    "items": [{
      "fileName": "fileName",
      "priceFileId": "priceFileId",
      "priceColumnName": "priceColumnName",
      "distributorId": "distributorId",
      "dateProcessed": "2025-01-04T02:11:02Z",
      "status": "Completed",
      "totalErrors": 68,
      "totalItems": 100,
      "percentageErrors": 169,
      "hasPriceAlerts": false,
      "id": "id"
    }],
    "itemCount": 1,
    "totalPages": 1,
    "totalItems": 1,
    "pageNumber": 1,
    "pageSize": 100
  } as Paginated<MetricsResponseModel>;

  mockAddressResponse = {
    address1: 'address-1-test',
    address2: 'address-2-test',
    city: 'city-test',
    country: 'country-test',
    stateProvince: 'state-test',
    postalCode: 'postal-code-test'
  } as AddressResponse;

  mockDistributorResponse = {
    id: '4',
    name: 'distributorTestName',
    branchName: 'distributorBranchName',
    phone: '834848309',
    address: mockAddressResponse

  } as DistributorResponse;

  mockDistributors = {
    items: [mockDistributorResponse],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<DistributorResponse>;

  mockContractorResponse = {
    id: '10',
    name: 'contractorTestName',
    phone: '2134232-322',
    address: mockAddressResponse
  } as ContractorResponse;

  mockContactResponse = {
    userId: '10',
    name: 'testUser',
    contractor: mockContractorResponse,
    email: 'something@gmail.com'
  } as ContactResponse;

  mockContactResponseItem = {
    identifier: '10',
    item: mockContactResponse
  } as ContactResponseItem;

  mockContractorDetails = {
    requestCount: 1,
    missingCount: 0,
    itemCount: 1,
    items: [mockContactResponseItem]
  } as BatchResponse<ContactResponseItem>;

  mockDistributorUser = { id: 1, name: 'User Name 1' };

  mockDistributorContact = {
    attachmentFlag: false,
    id: 1,
    imageSrc: '/assets/images/profile.svg',
    notificationFlag: false,
    userName: 'User Name 1'
  };

  mockDistributorUsersResponse = {
    items: [mockDistributorUser],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  };

  mockDistributorContactsResponse = {
    items: [mockDistributorContact],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  };
});

describe('ManageContractors Reducer', () => {
  const contractorsMockData = {
    branch: 'TSC',
    address: 'San Diego CA9',
    contractorName: 'TSC IAN JOSLIN',
    user: 'Kelly Test',
    companyAddress: 'San Diego CA',
    status: 'Approved',
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Price',
    requestedDate: '2012-04-30T02:15:12.356Z',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
    users: [
      {
        userName: 'User Name',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg'
      }
    ]
  } as Contractor;

  const mockRequest1 = {
    flag: true,
    data: contractorsMockData
  };

  const mockRequest2 = {
    flag: true,
    data: null
  };

  const mockRequest3 = {
    flag: false,
    data: null
  };

  describe('assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeTruthy();
    });

    it('should close assign popup', () => {
      const action = ManageContractorsActions.closeAssignPopUp({ assignPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ assignPopupVisible: false } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeFalsy();
    });
  });

  describe('upload popup', () => {
    it('should open upload popup', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ uploadPopupVisible: true } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeTruthy();
    });

    it('should close upload popup', () => {
      const action = ManageContractorsActions.closeUploadPopUp({ uploadPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ uploadPopupVisible: false } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeFalsy();
    });
  });

  describe('edit popup', () => {
    it('should open edit popup', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ editPopupVisible: true } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeTruthy();
    });

    it('should close edit popup', () => {
      const action = ManageContractorsActions.closeEditPopUp({ editPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ editPopupVisible: false } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeFalsy();
    });
  });

  describe('assign contractor list data', () => {
    it('should get popup data', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { assignPopupVisible: mockRequest1.flag, assignPopupData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.assignPopupData).toEqual(contractorsMockData);
    });
  });

  describe('edit Relationship data', () => {
    it('should get edit Relationship data', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { editPopupVisible: mockRequest1.flag, editRelationshipData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.editRelationshipData).toEqual(contractorsMockData);
    });
  });

  describe('upload price modal data', () => {
    it('should get upload price data', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { uploadPopupVisible: mockRequest1.flag, uploadPriceData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.uploadPriceData).toEqual(contractorsMockData);
    });
  });

  describe('load all relationships', () => {
    it('should get all relationships', () => {
      const action = ManageContractorsActions.loadAllRelationships({
        pageNumber: 1,
        pageSize: 100,
        distributorIds: []
      });

      const result = manageContractorsReducer(
        { relationships: null } as ManageContractorsState,
        action
      );

      expect(result.relationships).toEqual(null);
    });
  });

  describe('load all relationships success', () => {
    it('should get all relationships with success', () => {
      const action = ManageContractorsActions.loadAllRelationshipsSuccess({ relationships: mockRelationships });

      const result = manageContractorsReducer(
        { relationships: mockRelationships } as ManageContractorsState,
        action
      );

      expect(result.relationships).toEqual(mockRelationships);
    });
  });

  describe('load all distributor branches', () => {
    it('should get all distributor branches', () => {
      const action = ManageContractorsActions.loadDistributorBranches({ pageNumber: 1, pageSize: 100 });

      const result = manageContractorsReducer(
        { distributorBranches: null } as ManageContractorsState,
        action
      );

      expect(result.distributorBranches).toEqual(null);
    });
  });

  describe('load all distributor branches success', () => {
    it('should get all distributor branches with success', () => {
      const action = ManageContractorsActions.loadDistributorBranchesSuccess({ distributorBranches: mockDistributors });

      const result = manageContractorsReducer(
        { distributorBranches: mockDistributors } as ManageContractorsState,
        action
      );

      expect(result.distributorBranches).toEqual(mockDistributors);
    });
  });

  describe('load contractor details', () => {
    it('should get contractor details', () => {
      const action = ManageContractorsActions.loadContractorDetails({ contractorIds: [] });

      const result = manageContractorsReducer(
        { contractorDetails: null } as ManageContractorsState,
        action
      );

      expect(result.contractorDetails).toEqual(null);
    });
  });

  describe('load contractor details success', () => {
    it('should get contractor details with success', () => {
      const action = ManageContractorsActions.loadContractorDetailsSuccess({ contractorDetails: mockContractorDetails });

      const result = manageContractorsReducer(
        { contractorDetails: mockContractorDetails } as ManageContractorsState,
        action
      );

      expect(result.contractorDetails).toEqual(mockContractorDetails);
    });
  });

  describe('load price columns', () => {
    it('should get price columns', () => {
      const action = ManageContractorsActions.loadPriceColumns({ pageNumber: 1, pageSize: 100 });

      const result = manageContractorsReducer(
        { priceColumns: null } as ManageContractorsState,
        action
      );

      expect(result.priceColumns).toEqual(null);
    });
  });

  describe('load price columns', () => {
    it('should get price columns with success', () => {
      const action = ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns });

      const result = manageContractorsReducer(
        { priceColumns: mockPriceColumns } as ManageContractorsState,
        action
      );

      expect(result.priceColumns).toEqual(mockPriceColumns);
    });
  });

  describe('load metrics', () => {
    it('should get metrics columns with success and calculate the correct processedItems and processedPercentage', () => {
      const action = ManageContractorsActions.getMetricsSuccess({ metrics: mockMetrics });

      const result = manageContractorsReducer(
        { metrics: mockMetrics } as ManageContractorsState,
        action
      );

      expect(result.metrics).toEqual({
        ...mockMetrics,
        items: [{
          ...mockMetrics.items[0],
            processedItems: 32,
            processedPercentage: 32
        }]
      } as any);
    });

    it('should get metrics columns with success and calculate the correct processedItems and processedPercentage when totalErrors is 0 ', () => {
      mockMetrics.items = [{...mockMetrics.items[0], totalErrors: 0}];
      const action = ManageContractorsActions.getMetricsSuccess({ metrics: mockMetrics });

      const result = manageContractorsReducer(
        { metrics: mockMetrics } as ManageContractorsState,
        action
      );

      expect(result.metrics).toEqual({
        ...mockMetrics,
        items: [{
          ...mockMetrics.items[0],
            processedItems: 100,
            processedPercentage: 100
        }]
      } as any);
    });
  });

  describe('load distributor users', () => {
    it('should load distributor users', () => {
      const action = ManageContractorsActions.loadDistributorUsers({ pageNumber: 1, pageSize: 100 });

      const result = manageContractorsReducer(
        { distributorUsers: null } as ManageContractorsState,
        action
      );

      expect(result.distributorUsers).toEqual(null);
    });

    it('should load distributor users with success', () => {
      const action = ManageContractorsActions.loadDistributorUsersSuccess({ distributorUsers: mockDistributorUsersResponse }),
        result = manageContractorsReducer(
          { distributorUsers: mockDistributorContactsResponse } as ManageContractorsState,
          action
        );
      expect(result.distributorUsers).toEqual(jasmine.objectContaining({
        items: [jasmine.objectContaining({
          attachmentFlag: false,
          id: 1,
          imageSrc: '/assets/images/profile.svg',
          notificationFlag: false,
          userName: 'User Name 1'
        })],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 100
      }));
    });
  });

  describe('load distributor contacts', () => {
    const mockRelationshipId = '1';

    it('should get distributor contacts', () => {
      const action = ManageContractorsActions.loadDistributorContacts({ pageNumber: 1, pageSize: 100, relationshipId: mockRelationshipId });

      const result = manageContractorsReducer(
        { distributorContacts: null } as ManageContractorsState,
        action
      );

      expect(result.distributorContacts).toEqual(null);
    });

    it('should load distributor contacts with success', () => {
      const action = ManageContractorsActions.loadDistributorContactsSuccess({ distributorContacts: mockDistributorContactsResponse }),
        result = manageContractorsReducer(
          { distributorContacts: mockDistributorContactsResponse } as ManageContractorsState,
          action
        );

      expect(result.distributorContacts).toEqual(mockDistributorContactsResponse);
    });
  });

  describe('reset distributor contacts', () => {
    it('should reset distributor contacts data', () => {
      const action = ManageContractorsActions.resetDistributorContactsData();

      const result = manageContractorsReducer(
        { distributorContacts: null, distributorUsers: null } as ManageContractorsState,
        action
      );

      expect(result.distributorUsers).toEqual(null);
      expect(result.distributorContacts).toEqual(null);
    });
  });
});
