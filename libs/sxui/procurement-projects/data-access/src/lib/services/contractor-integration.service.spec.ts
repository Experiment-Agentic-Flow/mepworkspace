import { TestBed } from "@angular/core/testing";
import { ContractorIntegrationConfig } from "../config/contractor-integration.config";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { ContractorIntegrationService } from "./contractor-integration.service";
import { ErpProjectResponse } from "@hcworkspace/sxui/procurement-projects/model";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";

describe('ContractorIntegrationService', () => {
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;

  beforeEach(() => {
    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1'
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2'
        }
    ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1
    } as Paginated<ErpProjectResponse>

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
    { pageNumber: 1, pageSize: 100 },
    { pageNumber: 2, pageSize: 30 },
  ].forEach((event) => {
  it('should get erpProjects', () => {
      let erpProjectsResponse: Paginated<ErpProjectResponse>;

      const configStub = TestBed.inject(ContractorIntegrationConfig);
      configStub.contractorIntegrationURI = 'http://contractor-integration/v3';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const service = TestBed.inject(ContractorIntegrationService);

      service.getErpProjects(event.pageNumber, event.pageSize).subscribe((result) => erpProjectsResponse = result);
      const request = httpTestingController.expectOne(`http://contractor-integration/v3/erpProjects/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`);

      request.flush(mockErpProjectsResponse);

      expect(erpProjectsResponse).toEqual(mockErpProjectsResponse);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://contractor-integration/v3/erpProjects/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}`);
    });
  });

  it('should get erpProjects with default pageSize and pageNumber', () => {
    let erpProjectsResponse: Paginated<ErpProjectResponse>;

    const configStub = TestBed.inject(ContractorIntegrationConfig);
    configStub.contractorIntegrationURI = 'http://contractor-integration/v3';

    const httpTestingController = TestBed.inject(HttpTestingController);
    const service = TestBed.inject(ContractorIntegrationService);

    service.getErpProjects().subscribe((result) => erpProjectsResponse = result);
    const request = httpTestingController.expectOne('http://contractor-integration/v3/erpProjects/summaries?PageNumber=1&PageSize=100');

    request.flush(mockErpProjectsResponse);

    expect(erpProjectsResponse).toEqual(mockErpProjectsResponse);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual('http://contractor-integration/v3/erpProjects/summaries?PageNumber=1&PageSize=100');
  });
});
