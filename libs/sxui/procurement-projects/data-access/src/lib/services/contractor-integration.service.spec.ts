import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContractorIntegrationService } from './contractor-integration.service';
import { ErpProjectResponse, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { CONTRACTOR_INTEGRATION_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

describe('ContractorIntegrationService', () => {
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;

  beforeEach(() => {
    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1',
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2',
        },
      ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpProjectResponse>;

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
    { pageNumber: 1, pageSize: 100 },
    { pageNumber: 2, pageSize: 30 },
  ].forEach((event) => {
    it('should get erpProjects', () => {
      let erpProjectsResponse: Paginated<ErpProjectResponse>;

      const contractorIntegrationURI = TestBed.inject(CONTRACTOR_INTEGRATION_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const service = TestBed.inject(ContractorIntegrationService);

      service.getErpProjects(event.pageNumber, event.pageSize).subscribe((result) => (erpProjectsResponse = result));
      const request = httpTestingController.expectOne(
        `${contractorIntegrationURI}/v3/erpProjects/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`
      );

      request.flush(mockErpProjectsResponse);

      expect(erpProjectsResponse).toEqual(mockErpProjectsResponse);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(
        `${contractorIntegrationURI}/v3/erpProjects/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`
      );
    });
  });

  it('should get erpProjects with default pageSize and pageNumber', () => {
    let erpProjectsResponse: Paginated<ErpProjectResponse>;

    const contractorIntegrationURI = TestBed.inject(CONTRACTOR_INTEGRATION_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const service = TestBed.inject(ContractorIntegrationService);

    service.getErpProjects().subscribe((result) => (erpProjectsResponse = result));
    const request = httpTestingController.expectOne(
      `${contractorIntegrationURI}/v3/erpProjects/summaries?PageNumber=1&PageSize=100`
    );

    request.flush(mockErpProjectsResponse);

    expect(erpProjectsResponse).toEqual(mockErpProjectsResponse);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(
      `${contractorIntegrationURI}/v3/erpProjects/summaries?PageNumber=1&PageSize=100`
    );
  });
});
