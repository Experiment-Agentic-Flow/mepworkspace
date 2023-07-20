import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ContractorService } from './contractor.service';
import { config } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { BatchResponse, ContactResponse, ContactResponseItem, ContractorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';

describe('ContractorService', () => {
  let service: ContractorService;
  let httpTestingController: HttpTestingController;
  let mockContractorDetails : BatchResponse<ContactResponseItem>;
  let mockContractorResponse: ContractorResponse;
  let mockAddressResponse : AddressResponse;
  let mockContactResponse: ContactResponse;
  let mockContactResponseItem: ContactResponseItem;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContractorService, { provide: ContractorsManagerDataAccessConfig, useFactory: () => config }],
    });
    service = TestBed.inject(ContractorService);
    httpTestingController = TestBed.inject(HttpTestingController);

    mockContractorResponse = {
      id: "10",
      name: "contractorTestName",
      phone: "2134232-322",
      address: mockAddressResponse
    }as ContractorResponse;

    mockAddressResponse = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    }as AddressResponse;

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
  });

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
});
