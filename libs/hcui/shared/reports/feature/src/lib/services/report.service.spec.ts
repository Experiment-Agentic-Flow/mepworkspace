import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConfigResponse, ReportService } from './report.service';
import { MockService } from 'ng-mocks';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';
import { StateService } from '../application-services/state.service';

describe('ReportService', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService);
    stateService.environmentType = "dev";

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ReportService,
        { provide: ESTIMATE_DATA_BASE_URI, useFactory: () => 'http://service/estimatedata' },
        { provide: StateService, useValue: stateService },
      ],
    });
    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getQuotationEmbedConfig is called', () => {
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    let response: ConfigResponse;
    const subject = TestBed.inject(ReportService);
    subject.getQuotationEmbedConfig().subscribe(config => {
      response = config;
    });

    const req = httpTestController.expectOne({
      url: 'http://service/estimatedata/reports/quotationEmbedConfig?enviroment=dev',
      method: 'GET',
    });
    
    expect(req.request.headers.get('X-Application')).toEqual('mep');
  });
});
