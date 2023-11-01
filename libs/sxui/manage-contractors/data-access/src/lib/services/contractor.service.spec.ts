import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ContractorService } from './contractor.service';
import { config } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { BatchResponse, ContactResponse, ContactResponseItem, ContractorResponse, DistributorResponse, Relationship, RelationshipResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';

describe('ContractorService', () => {
  let service: ContractorService;
  let httpTestingController: HttpTestingController;
  let mockDistributorSummary: DistributorSummary;
  let mockContractorSummary: ContractorSummary;
  let mockRelationshipResponse: RelationshipResponse;
  let mockRelationship: Relationship;
  let mockRelationships: Paginated<Relationship>;
  let mockDistributors: Paginated<DistributorResponse>;
  let mockDistributorResponse: DistributorResponse;
  let mockAddressResponse : AddressResponse;
  let mockContactResponse: ContactResponse;
  let mockContractorResponse: ContractorResponse;
  let mockContactResponseItem: ContactResponseItem;
  let mockContractorDetails : BatchResponse<ContactResponseItem>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContractorService, { provide: ContractorsManagerDataAccessConfig, useFactory: () => config }],
    });
    service = TestBed.inject(ContractorService);
    httpTestingController = TestBed.inject(HttpTestingController);

    mockDistributorSummary = {
      id: "1",
      name: "distributorTestName",
      url: "distributorTestUrl"
    } as DistributorSummary;
    mockContractorSummary = {
      id: "2",
      name: "contractorTestName",
      url: "contractorTestUrl"
    } as ContractorSummary;

    mockRelationshipResponse = {
      id: "3",
      distributor: mockDistributorSummary,
      contractor: mockContractorSummary,
      status: "pending",
      statusUtc: "2020-10-10",
      details: []
    } as RelationshipResponse;

    mockRelationship = {
      relationship: mockRelationshipResponse,
      pricingEnabled: true,
      orderingEnabled : false,
      accountNumber : 12314,
      priceColumn: "100",
      contractorPointOfContact: "12"
    }as Relationship;

    mockRelationships = {
      items: [mockRelationship],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    }as Paginated<Relationship>;

    mockAddressResponse = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    }as AddressResponse;

    mockDistributorResponse = {
      id: "1",
      name: "distributorTestName",
      branchName: "distributorBranchName",
      phone: "834848309",
      address: mockAddressResponse

    }as DistributorResponse;

    mockDistributors = {
      items: [mockDistributorResponse, mockDistributorResponse],
      itemCount: 1,
      totalPages: 2,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 1
    }as Paginated<DistributorResponse>;

    mockContractorResponse = {
      id: "2",
      name: "contractorTestName",
      phone: "2134232-322",
      address: mockAddressResponse
    }as ContractorResponse;

    mockContactResponse = {
      userId: "10",
      name: "testUser",
      contractor: mockContractorResponse,
      email : "something@gmail.com"
    } as ContactResponse;

    mockContactResponseItem = {
      identifier: "10",
      item: mockContactResponse
    }as ContactResponseItem;

    mockContractorDetails = {
      requestCount: 1,
      missingCount: 0,
      itemCount : 1,
      items: [mockContactResponseItem]
    }as BatchResponse<ContactResponseItem>
  })

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContractorDetails', ()=>{
    it('should get contractor details', ()=>{
      const config = TestBed.inject(ContractorsManagerDataAccessConfig);
      config.contractorUrl = 'http://contractorServiceUrl';

      const subject = TestBed.inject(ContractorService);

      const results = [];

      var contractorIds = []
      subject.getContractorDetails(contractorIds).subscribe((result)=>results.push(result))

      const request = httpTestingController.expectOne(`http://contractorServiceUrl/v1/contacts`);
      request.flush(mockContractorDetails);

      expect(results[0]).toEqual(mockContractorDetails);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://contractorServiceUrl/v1/contacts`);
      expect(request.request.body).toEqual({userIds: contractorIds})

    })
  })

  describe('mapToContractor',()=>{

    it('should map to contractor model',()=>{
      var contractors = service.mapToContractor(mockContractorDetails.items, mockDistributors.items, mockRelationships.items);
      expect(contractors.length).toBe(2)
    });
    it('should map to contractor model, but fails',()=>{
      var contractors = service.mapToContractor([], [], []);
      expect(contractors.length).toBe(0)
    });
  })
})
