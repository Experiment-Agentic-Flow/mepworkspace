import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { config } from 'rxjs';
import { DistributorService } from './distributor.service';
import { TestBed } from '@angular/core/testing';
import { DistributorResponse, Price } from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { DistributorConfig } from '@hcworkspace/shared/content/distributor/management/data-access';


describe('DistributorServiceTsService', () => {
  let service: DistributorService;
  let mockDistributorResponse: DistributorResponse;
  let httpTestingController: HttpTestingController;
  let mockDistributors: Paginated<DistributorResponse>;
  let mockAddressResponse : AddressResponse;
  let mockPriceColumns: Paginated<Price>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DistributorService, { provide: DistributorConfig, useFactory: () => config }],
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

    mockPriceColumns = {
      items: [{ id: 100, name: '100' }],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    } as Paginated<Price>;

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

        const config = TestBed.inject(DistributorConfig);
        config.distributorURI = 'http://distributorServiceUrl';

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

  describe('getPriceColumns', ()=>{
    [
      { pageNumber: undefined, pageSize:  undefined},
      { pageNumber: 1, pageSize: 100 },
    ].forEach(testData=>{
      it('should get price columns', ()=>{

        const config = TestBed.inject(ContractorsManagerDataAccessConfig);
        config.distributorFilesServiceUrl = 'http://distributorServiceUrl';

        let expectedUrl = `http://distributorServiceUrl/v1/pricefiles/pricecolumns?PageNumber=${testData.pageNumber}&PageSize=${testData.pageSize}`;

        if(testData.pageNumber === undefined && testData.pageSize === undefined){
          expectedUrl = `http://distributorServiceUrl/v1/pricefiles/pricecolumns?PageNumber=1&PageSize=100`;
        }

        const results = [];

        service.getPriceColumns(testData.pageNumber, testData.pageSize).subscribe((result)=>results.push(result))

        const request = httpTestingController.expectOne(expectedUrl);
        request.flush(mockPriceColumns);

        expect(results[0]).toEqual(mockPriceColumns);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(expectedUrl);
      })
    })

  })
});
