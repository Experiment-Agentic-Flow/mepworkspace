import {
  BatchResponse,
  ContactResponse,
  ContactResponseItem,
  ContractorResponse,
  DistributorContactModel,
  DistributorResponse,
  Relationship,
  RelationshipResponse
} from '@hcworkspace/sxui/manage-contractors/model';
import { initialManageContractorsState, ManageContractorsPartialState } from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { DistributorUserResponseModel } from '../../../../model/src/lib/models/distributor-user-response.model';
import { MetricsResponseModel } from '@hcworkspace/sxui/manage-contractors/model';

describe('ManageContractors Selectors', () => {
  let state: ManageContractorsPartialState;
  const mockData = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: 'Rejected',
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Test YE',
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
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg'
      }
    ]
  };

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
  let mockDistributorUsersResponse: Paginated<DistributorContactModel>;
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

    mockDistributorUser = { id: 1, name: 'distributorUserTestName' };

    mockDistributorContact = {
      attachmentFlag: true,
      id: 1,
      imageSrc: '/assets/images/profile.svg',
      notificationFlag: true,
      userName: 'User Name 1'
    };

    mockDistributorUsersResponse = {
      items: [mockDistributorContact],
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

  describe('isAssignPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupVisible: true
        }
      };
      const result = ManageContractorsSelectors.isAssignPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getAssignPopupData', () => {
    it('should return assign popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupData: mockData
        }
      };
      const result = ManageContractorsSelectors.getAssignPopupData(state);
      expect(result).toEqual(mockData);
    });
  });
  describe('isUploadPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          uploadPopupVisible: true
        }
      };
      const result = ManageContractorsSelectors.isUploadPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isEditPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          editPopupVisible: true
        }
      };
      const result = ManageContractorsSelectors.isEditPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getRelationshipData', () => {
    it('should return edit relationship popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          editRelationshipData: mockData
        }
      };
      const result = ManageContractorsSelectors.getRelationshipData(state);
      expect(result).toEqual(mockData);
    });
  });

  describe('getUploadPriceData', () => {
    it('should return upload price popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          uploadPriceData: mockData
        }
      };
      const result = ManageContractorsSelectors.getUploadPriceData(state);
      expect(result).toEqual(mockData);
    });
  });

  describe('getAllRelationships', () => {
    it('should return all relationships', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          relationships: mockRelationships
        }
      };
      const result = ManageContractorsSelectors.getAllRelationships(state);
      expect(result).toEqual(mockRelationships);
    });
  });

  describe('getDistributorBranches', () => {
    it('should return all distributor branches', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          distributorBranches: mockDistributors
        }
      };
      const result = ManageContractorsSelectors.getDistributorBranches(state);
      expect(result).toEqual(mockDistributors);
    });
  });

  describe('getContractorDetails', () => {
    it('should return contractor details', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          contractorDetails: mockContractorDetails
        }
      };
      const result = ManageContractorsSelectors.getContractorDetails(state);
      expect(result).toEqual(mockContractorDetails);
    });
  });

  describe('getPriceColumns', () => {
    it('should return price columns', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          priceColumns: mockPriceColumns
        }
      };
      const result = ManageContractorsSelectors.getPriceColumns(state);
      expect(result).toEqual(mockPriceColumns);
    });
  });

  describe('getMetricsList', () => {
    it('should return metrics columns', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          metrics: mockMetrics
        }
      };
      const result = ManageContractorsSelectors.getMetricsList(state);
      expect(result).toEqual(mockMetrics);
    });
  });

  describe('getDistributorUsers', () => {
    it('should return distributor users', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          distributorUsers: mockDistributorUsersResponse
        }
      };
      const result = ManageContractorsSelectors.getDistributorUsers(state);
      expect(result).toEqual(mockDistributorUsersResponse);
    });
  });

  describe('getDistributorContacts', () => {
    it('should return distributor users', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          distributorContacts: mockDistributorContactsResponse
        }
      };
      const result = ManageContractorsSelectors.getDistributorContacts(state);
      expect(result).toEqual(mockDistributorContactsResponse);
    });
  });
});
