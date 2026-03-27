import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportsService } from './reports.service';
import { REPORTS_MANAGER_SERVICE_BASE_URI } from '@hcworkspace/hcui/shared/reports/tokens';
import { EmbedToken, ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';

describe('ReportSetupService', () => {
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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getEmbedConfig is called', () => {
    const endpoint = '/quotation/quotationEmbedConfig';
    const response = { id: 'report-id' } as ReportConfiguration;
    let result: ReportConfiguration;

    service.getEmbedConfig(endpoint).subscribe((config) => {
      result = config;
    });

    const req = httpMock.expectOne({
      url: `http://service/reportsmanagerserice${endpoint}`,
      method: 'GET',
    });

    expect(req.request.headers.get('X-Application')).toEqual('mep');
    req.flush(response);
    expect(result).toEqual(response);
  });

  it('should return the embed token when refreshToken is called', () => {
    const reportId = 'testReportId';
    const response = { tokenId: 'token-id' } as EmbedToken;
    let result: EmbedToken;

    service.refreshToken(reportId).subscribe((token) => {
      result = token;
    });

    const req = httpMock.expectOne({
      url: `http://service/reportsmanagerserice/token/refresh/${reportId}`,
      method: 'GET',
    });

    req.flush(response);
    expect(result).toEqual(response);
  });
});
