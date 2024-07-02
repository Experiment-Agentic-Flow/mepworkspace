import { TestBed } from '@angular/core/testing';
import { ReportService } from '../../services/report.service';
import { ReportsComponent } from './reports.component';
import { MockService } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of } from 'rxjs';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportService: ReportService;
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    reportService = MockService(ReportService);
    authenticateApi = MockService(AuthenticateApi);
    authenticateApi.accessToken$ = of("accessToken");


    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      physicalDrawings: [],
      version: 2,
    } as Estimate);

    TestBed.configureTestingModule({
      providers: [
        ReportsComponent,
        { provide: ReportService, useValue: reportService },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
    component = TestBed.inject(ReportsComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct report configuration', () => {
    authenticateApi.accessToken$ = of('accessToken');
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      physicalDrawings: [],
      version: 2,
    } as Estimate);

    component = TestBed.inject(ReportsComponent);
    const expectedConfig = {
      type: 'report',
      embedUrl: '',
      tokenType: 1,
      accessToken: '',
      settings: undefined,
      id: ''
    };

    expect(component.reportConfig).toEqual(expectedConfig);
  });

  it('should update reportConfig when ngOnInit is called and selectedEstimate, accessToken are set', () => {
    const response = {
      EmbedToken: { Token: 'token' },
      Id: 'id',
      EmbedUrl: 'url',
    };
    jest.spyOn(reportService, 'getQuotationEmbedConfig').mockReturnValue(of(response));

    component.ngOnInit();

    expect(reportService.getQuotationEmbedConfig).toHaveBeenCalledWith();
    expect(component.reportConfig).toEqual({
      accessToken: 'token',
      id: 'id',
      embedUrl: 'url',
      tokenType: 1,
      settings: undefined,
      type: 'report',
      parameterValues: [
        { name: 'EstimateId', value: '1111' },
        { name: 'AccessToken', value: 'accessToken' },
        { name: 'EstimateName', value: 'test' },
      ]
    });
  });

  it('should not update reportConfig when selectedEstimate, accessToken are not set', () => {
    const response = {
      EmbedToken: { Token: 'token' },
      Id: 'id',
      EmbedUrl: 'testUrl',
    };
    jest.spyOn(reportService, 'getQuotationEmbedConfig').mockReturnValue(of(response));
    authenticateApi = TestBed.inject(AuthenticateApi);

    authenticateApi.accessToken$ = of(undefined);
    estimatesApi = TestBed.inject(EstimatesApi);
    estimatesApi.selectedEstimate$ = of(null);
    component = TestBed.inject(ReportsComponent);

    component.ngOnInit();

    expect(reportService.getQuotationEmbedConfig).not.toHaveBeenCalledWith();
    expect(component.reportConfig).toEqual({
      accessToken: '',
      settings: undefined,
      id: '',
      embedUrl: "",
      tokenType: 1,
      type: "report",

    });

  });

});

