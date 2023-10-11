import { ErpVendorResponse, Paginated } from "@hcworkspace/shared/content/distributor/management/model";
import { ContractorIntegrationConfig } from "../config/contractor-integration.config";
import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { ContractorIntegrationService } from "./contractor-integration.service";

describe('ContractorIntegrationService', () => {
  let mockErpVendorsResponse: Paginated<ErpVendorResponse>;

  beforeEach(() => {
    mockErpVendorsResponse = {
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

    const config: ContractorIntegrationConfig = <any>{ };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContractorIntegrationService,
        { provide: ContractorIntegrationConfig, useFactory: () => config }
      ]
    });
  });

  it('should be created', () => {
    const contractorIntegrationService = TestBed.inject(ContractorIntegrationService);
    expect(contractorIntegrationService).toBeTruthy();
  });

  [
    { pageNumber: 2, pageSize: 50 },
    { pageNumber: 2, pageSize: 30 },
  ].forEach((event) => {
  it('should get erpVendors', () => {
      let erpVendorsResponse: Paginated<ErpVendorResponse>;

      const configStub = TestBed.inject(ContractorIntegrationConfig);
      configStub.contractorIntegrationURI = 'http://contractor-integration/v3';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const service = TestBed.inject(ContractorIntegrationService);

      service.getErpVendors(event.pageNumber, event.pageSize).subscribe((result) => erpVendorsResponse = result);
      const request = httpTestingController.expectOne(`http://contractor-integration/v3/erpVendors?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`);

      request.flush(mockErpVendorsResponse);

      expect(erpVendorsResponse).toEqual(mockErpVendorsResponse);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://contractor-integration/v3/erpVendors?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`);
    });
  });

  it('should get erpVendors with default pageSize and pageNumber', () => {
    let erpVendorsResponse: Paginated<ErpVendorResponse>;

    const configStub = TestBed.inject(ContractorIntegrationConfig);
    configStub.contractorIntegrationURI = 'http://contractor-integration/v3';

    const httpTestingController = TestBed.inject(HttpTestingController);
    const service = TestBed.inject(ContractorIntegrationService);

    service.getErpVendors().subscribe((result) => erpVendorsResponse = result);
    const request = httpTestingController.expectOne('http://contractor-integration/v3/erpVendors?PageNumber=1&PageSize=100');

    request.flush(mockErpVendorsResponse);

    expect(erpVendorsResponse).toEqual(mockErpVendorsResponse);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual('http://contractor-integration/v3/erpVendors?PageNumber=1&PageSize=100');
  });
});
