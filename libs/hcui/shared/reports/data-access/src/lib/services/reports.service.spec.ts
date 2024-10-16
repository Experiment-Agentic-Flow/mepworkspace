import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportsService } from './reports.service';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('ReportsService', () => {
  let service: ReportsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ReportsService, { provide: ESTIMATE_DATA_BASE_URI, useFactory: () => 'http://service/estimatedata' }],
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
      url: 'http://service/estimatedata/reports/quotationEmbedConfig',
      method: 'GET',
    });

    expect(req.request.headers.get('X-Application')).toEqual('mep');
  });
});
