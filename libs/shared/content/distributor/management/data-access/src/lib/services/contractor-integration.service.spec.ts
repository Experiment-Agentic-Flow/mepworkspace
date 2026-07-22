import { ErpVendorResponse, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContractorIntegrationService } from './contractor-integration.service';
import { CONTRACTOR_INTEGRATION_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

describe('ContractorIntegrationService', () => {
  let mockErpVendorsResponse: Paginated<ErpVendorResponse>;

  beforeEach(() => {
    mockErpVendorsResponse = {
      itemCount: 2,
      items: [
        {
          name: 'erpVendorName-1',
          erpVendorCode: 'erpVendorCode-1',
        },
        {
          name: 'erpVendorName-2',
          erpVendorCode: 'erpVendorCode-2',
        },
      ] as ErpVendorResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpVendorResponse>;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContractorIntegrationService,
        { provide: CONTRACTOR_INTEGRATION_BASE_URI, useFactory: () => 'http://contractor-integration' },
      ],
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

      const contractorIntegrationURI = TestBed.inject(CONTRACTOR_INTEGRATION_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const service = TestBed.inject(ContractorIntegrationService);

      service.getErpVendors(event.pageNumber, event.pageSize).subscribe((result) => (erpVendorsResponse = result));
      const request = httpTestingController.expectOne(
        `${contractorIntegrationURI}/v3/erpVendors?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`
      );

      request.flush(mockErpVendorsResponse);

      expect(erpVendorsResponse).toEqual(mockErpVendorsResponse);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(
        `${contractorIntegrationURI}/v3/erpVendors?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`
      );
    });
  });

  it('should get erpVendors with default pageSize and pageNumber', () => {
    let erpVendorsResponse: Paginated<ErpVendorResponse>;

    const contractorIntegrationURI = TestBed.inject(CONTRACTOR_INTEGRATION_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const service = TestBed.inject(ContractorIntegrationService);

    service.getErpVendors().subscribe((result) => (erpVendorsResponse = result));
    const request = httpTestingController.expectOne(
      `${contractorIntegrationURI}/v3/erpVendors?PageNumber=1&PageSize=100`
    );

    request.flush(mockErpVendorsResponse);

    expect(erpVendorsResponse).toEqual(mockErpVendorsResponse);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${contractorIntegrationURI}/v3/erpVendors?PageNumber=1&PageSize=100`);
  });
});
