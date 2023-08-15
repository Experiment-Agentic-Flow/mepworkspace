import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { config } from 'rxjs';
import { ContractorsManagerDataAccessConfig } from '../config/contractors-manager-data-access.config';
import { DistributorService } from './distributor.service';
import { TestBed } from '@angular/core/testing';
import { DistributorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';


describe('DistributorServiceTsService', () => {
  let service: DistributorService;
  let mockDistributorResponse: DistributorResponse;
  let httpTestingController: HttpTestingController;
  let mockDistributors: Paginated<DistributorResponse>;
  let mockAddressResponse : AddressResponse;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DistributorService, { provide: ContractorsManagerDataAccessConfig, useFactory: () => config }],
    });
    service = TestBed.inject(DistributorService);
    httpTestingController = TestBed.inject(HttpTestingController);

    mockAddressResponse = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    }as AddressResponse;

    mockDistributorResponse = {
      id: "4",
      name: "distributorTestName",
      branchName: "distributorBranchName",
      phone: "834848309",
      address: mockAddressResponse

    }as DistributorResponse;

    mockDistributors = {
      items: [mockDistributorResponse],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    }as Paginated<DistributorResponse>;

  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBranches', ()=>{
    [
      { pageNumber: undefined, pageSize:  undefined},
      { pageNumber: 1, pageSize: 100 },
    ].forEach(testData=>{
      it('should get distributor branches', ()=>{

        const config = TestBed.inject(ContractorsManagerDataAccessConfig);
        config.distributorUrl = 'http://distributorServiceUrl';

        let expectedUrl = `http://distributorServiceUrl/v1/distributors/branches?PageNumber=${testData.pageNumber}&PageSize=${testData.pageSize}`;

        if(testData.pageNumber === undefined && testData.pageSize === undefined){

          expectedUrl = `http://distributorServiceUrl/v1/distributors/branches?PageNumber=1&PageSize=100`;

        }

        const results = [];

        service.getBranches(testData.pageNumber, testData.pageSize).subscribe((result)=>results.push(result))

        const request = httpTestingController.expectOne(expectedUrl);
        request.flush(mockDistributors);

        expect(results[0]).toEqual(mockDistributors);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(expectedUrl);
      })
    })

  })
});
