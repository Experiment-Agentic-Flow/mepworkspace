import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportsService } from './reports.service';
import { REPORTS_MANAGER_SERVICE_BASE_URI } from '@hcworkspace/hcui/shared/reports/tokens';

describe('ReportsService', () => {
  let service: ReportsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ReportsService,
        { provide: REPORTS_MANAGER_SERVICE_BASE_URI, useFactory: () => 'http://service/reportsmanagerserice' },
      ],
    });
    service = TestBed.inject(ReportsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getQuotationEmbedConfig is called', () => {
    service.getQuotationEmbedConfig().subscribe((config) => {
      const response = config;
    });

    const req = httpMock.expectOne({
      url: 'http://service/reportsmanagerserice/quotation/quotationEmbedConfig',
      method: 'GET',
    });

    expect(req.request.headers.get('X-Application')).toEqual('mep');
  });

  it('should create report make httpClient POST request with correct URL when createReport is called', () => {
    const emissions = [];
    const requestData = {
      estimateId: 'estimateId',
      userEstimateId: 'userEstimateId',
      estimateName: 'estimateName',
      projectTotal: 100,
      currency: '$',
    };

    service
      .createReport(requestData.estimateId, requestData.userEstimateId, requestData.estimateName, requestData.projectTotal, requestData.currency)
      .subscribe((e) => emissions.push(e));

    const req = httpMock.expectOne({
      url: 'http://service/reportsmanagerserice/quotation/create-quotation',
      method: 'POST',
    });
    req.flush(requestData);

    expect(emissions[0]).toEqual(requestData);
    expect(req.request.method).toEqual('POST');
    expect(req.request.url).toEqual('http://service/reportsmanagerserice/quotation/create-quotation');
    expect(req.request.body).toEqual(requestData);
    expect(req.request.headers.get('X-Application')).toEqual('mep');
    expect(req.request.responseType).toEqual('json');

  });

  it('should return the embed token when refreshToken is called', () => {
    const reportId = 'testReportId';
    service.refreshToken(reportId).subscribe((token) => {
      const response = token;
    });

    const req = httpMock.expectOne({
      url: `http://service/reportsmanagerserice/token/refresh/${reportId}`,
      method: 'GET',
    });
  });
});
