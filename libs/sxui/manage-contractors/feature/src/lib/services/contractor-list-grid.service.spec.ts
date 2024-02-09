import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { ContractorListGridService } from './contractor-list-grid.service';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { DistributorSummary } from '../../../../model/src/lib/models/distributor.-summary.model';
import { ContractorSummary } from '../../../../model/src/lib/models/contractor-summary.model';
import {
  BatchResponse,
  ContactResponse,
  ContactResponseItem,
  ContractorResponse,
  DistributorResponse,
  Relationship,
  RelationshipResponse
} from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from '../../../../model/src/lib/models/address-response.model';

describe('ContractorListGridService', () => {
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

  let manageContractorsFacade = {
    getAllRelationships$: EMPTY,
    getDistributorBranches$: EMPTY,
    getContractorDetails$: EMPTY,
    resetContractorsGridData() {
    },
    loadAllRelationships() {
    },
    loadDistributorBranches() {
    },
    loadContractorDetails() {
    }
  };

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
    id: '1',
    name: 'distributorTestName',
    branchName: 'distributorBranchName',
    phone: '834848309',
    address: mockAddressResponse

  } as DistributorResponse;

  mockDistributors = {
    items: [mockDistributorResponse, mockDistributorResponse],
    itemCount: 1,
    totalPages: 2,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 1
  } as Paginated<DistributorResponse>;

  mockContractorResponse = {
    id: '2',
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: ManageContractorsFacade,
          useFactory: () => MockService(ManageContractorsFacade, manageContractorsFacade)
        }
      ]
    });
  });

  it('should be created', () => {
    const service: ContractorListGridService = TestBed.inject(ContractorListGridService);
    expect(service).toBeTruthy();
  });

  describe('loadDistributorBranchesByPage', () => {
    it('should load all distributor branches', fakeAsync(() => {
      const service: ContractorListGridService = TestBed.inject(ContractorListGridService);
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
      spyOn(manageContractorsFacade, 'loadDistributorBranches');

      let result = undefined;
      service.loadDistributorBranchesByPage().then(() => result = {
        distributors: mockDistributors.items,
        totalPages: mockDistributors.totalPages
      });
      tick(100);

      expect(manageContractorsFacade.loadDistributorBranches).toHaveBeenCalled();
    }));
  });

  describe('loadContractorDetails', () => {
    it('should load contractor details', fakeAsync(() => {
      const service: ContractorListGridService = TestBed.inject(ContractorListGridService);
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getContractorDetails$ = of(mockContractorDetails);
      service.relationships = mockRelationships.items;

      spyOn(manageContractorsFacade, 'loadContractorDetails');

      let result = undefined;
      service.loadContractorDetails().then(() => result = mockContractorDetails);

      tick(100);

      expect(manageContractorsFacade.loadContractorDetails).toHaveBeenCalledWith(['12']);
    }));
  });

  describe('loadRelationshipsByPage', () => {
    it('should load all relationships by page', fakeAsync(() => {
      const service: ContractorListGridService = TestBed.inject(ContractorListGridService);
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getAllRelationships$ = of(mockRelationships);
      service.distributorsBranches = [mockDistributorResponse];
      spyOn(manageContractorsFacade, 'loadAllRelationships');

      let result = undefined;
      service.loadRelationshipsByPage().then(() => result = mockRelationships);

      tick(100);

      expect(manageContractorsFacade.loadAllRelationships).toHaveBeenCalledWith(1, ['1'], 100);
    }));
  });

  describe('loadAllDistributors', () => {
    it('should load all distributors', fakeAsync(async () => {
      const service: ContractorListGridService = TestBed.inject(ContractorListGridService);
      const distributorBranches = { distributors: [], totalPages: 2 };
      const relationships = { relationships: [], totalPages: 2 };
      const nextBranchesPageResponse = { distributors: [], totalPages: 2 };
      const nextRelationshipsPageResponse = { relationships: [], totalPages: 2 };

      spyOn(service, 'loadDistributorBranchesByPage').and.returnValues(
        of(distributorBranches).toPromise(),
        of(nextBranchesPageResponse).toPromise()
      );
      spyOn(service, 'loadRelationshipsByPage').and.returnValues(
        of(relationships).toPromise(),
        of(nextRelationshipsPageResponse).toPromise()
      );
      spyOn(service, 'loadContractorDetails');

      await service.loadAllDistributors();
      tick();

      expect(service.distributorsBranches.length).toBe(0);
      expect(service.relationships.length).toBe(0);
      expect(service.loadContractorDetails).toHaveBeenCalled();
    }));
  });
});
