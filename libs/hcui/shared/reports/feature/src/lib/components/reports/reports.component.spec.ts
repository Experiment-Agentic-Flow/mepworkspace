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
    reportsFacade.quotationId$ = new BehaviorSubject<string>('quotationId');
    spyOnAllFunctions(reportsFacade);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateid',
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
      estimateid: 'userEstimateid',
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
    expect(reportsFacade.createQuotationReport).toHaveBeenCalledTimes(1);
  });

  it('should call createQuotationReport from reports facade when selectedEstimate is set', () => {
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateid',
      physicalDrawings: [],
      version: 2,
    } as Estimate);
    expect(reportsFacade.createQuotationReport).toHaveBeenCalledWith('1111', 'userEstimateid','test');
    expect(reportsFacade.createQuotationReport).toHaveBeenCalledTimes(1);

  });

  it('should update reportConfig when config response and quotationId are valid', () => {
    let reportsFacade = TestBed.inject(ReportsFacade);
    const response = {
      embedToken: 'token',
      id: 'id',
      embedUrl: 'url',
    };
    (reportsFacade.configResponse$ as BehaviorSubject<ConfigResponse>).next(response);
    (reportsFacade.quotationId$ as BehaviorSubject<string>).next('quotationId');

    expect(component.reportConfig.id).toEqual('id');
    expect(component.reportConfig.embedUrl).toEqual('url');
    expect(component.reportConfig.tokenType).toEqual(pbi.models.TokenType.Embed);
    expect(component.reportConfig.settings).toEqual(undefined);
    expect(component.reportConfig.type).toEqual('report');
    expect(component.reportConfig.parameterValues).toEqual([{ name: 'QuotationId', value: 'quotationId' }]);
    expect(component.reportConfig.accessToken).toEqual('token');

  });

  [null, undefined].forEach((quotationId) => {
    it('should not update reportConfig when quotationId is not valid', () => {
      const response = {
        embedToken: 'token',
        id: 'id',
        embedUrl: 'url',
      };
      (reportsFacade.quotationId$ as BehaviorSubject<string>).next(quotationId);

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
