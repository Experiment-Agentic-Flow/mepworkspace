import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConfigResponse, ReportService } from './report.service';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('ReportService', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ReportService,
        { provide: ESTIMATE_DATA_BASE_URI, useFactory: () => 'http://service/estimatedata' },
      ],
    });
    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getQuotationEmbedConfig is called', () => {

    let response: ConfigResponse;
    service.getQuotationEmbedConfig().subscribe(config => {
      response = config;
    });

    const req = httpMock.expectOne({
      url: 'http://service/estimatedata/reports/quotationEmbedConfig',
      method: 'GET',
    });

    expect(req.request.headers.get('X-Application')).toEqual('mep');
  });
});
