import { TestBed } from '@angular/core/testing';
import { ReportsComponent } from './reports.component';
import { MockService } from 'ng-mocks';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of } from 'rxjs';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import * as pbi from 'powerbi-client';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
import { BehaviorSubject } from 'rxjs';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportsFacade: ReportsFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    reportsFacade = MockService(ReportsFacade);
    reportsFacade.configResponse$ = new BehaviorSubject<ConfigResponse>(null);
    spyOnAllFunctions(reportsFacade);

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
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
    component = TestBed.inject(ReportsComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct report configuration', () => {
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
      id: '',
    };

    expect(component.reportConfig).toEqual(expectedConfig);
  });

  it('should call getQuotationEmbedConfig from reports facade', () => {
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      physicalDrawings: [],
      version: 2,
    } as Estimate);
    expect(reportsFacade.createQuotationReport).toHaveBeenLastCalledWith('1111');
  });

  it('should update reportConfig when config response is valid', () => {
    const response = {
      embedToken: 'token',
      id: 'id',
      embedUrl: 'url',
    };
    (reportsFacade.configResponse$ as BehaviorSubject<ConfigResponse>).next(response);
    expect(component.reportConfig).toEqual({
      id: 'id',
      embedUrl: 'url',
      tokenType: pbi.models.TokenType.Embed,
      settings: undefined,
      type: 'report',
      accessToken: 'token',
      parameterValues: [],
    });
  });

  [null, undefined].forEach((response) => {
    it('should not update reportConfig when config response is not valid', () => {
      (reportsFacade.configResponse$ as BehaviorSubject<ConfigResponse>).next(response);
      expect(component.reportConfig).toEqual({
        accessToken: '',
        settings: undefined,
        id: '',
        embedUrl: '',
        tokenType: 1,
        type: 'report',
      });
    });
  });
});
