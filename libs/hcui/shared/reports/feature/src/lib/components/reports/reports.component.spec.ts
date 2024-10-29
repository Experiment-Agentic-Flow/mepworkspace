import { TestBed } from '@angular/core/testing';
import { ReportsComponent } from './reports.component';
import { MockService } from 'ng-mocks';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of } from 'rxjs';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import * as pbi from 'powerbi-client';
import { EmbedToken, ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { BehaviorSubject } from 'rxjs';
import { Action } from '@ngrx/store';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoCurrencyPipe } from '@ngneat/transloco-locale';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportsFacade: ReportsFacade;
  let estimatesApi: EstimatesApi;
  let translateService: TranslocoService;

  beforeEach(() => {
    reportsFacade = MockService(ReportsFacade);
    reportsFacade.reportConfiguration$ = new BehaviorSubject<ReportConfiguration>(null);
    reportsFacade.quotationId$ = new BehaviorSubject<string>('quotationId');
    reportsFacade.refreshTokenSuccess$ = new BehaviorSubject<
      { embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>
    >({ embedToken: {} as EmbedToken, type: '[Reports] Refresh Token Success' });
    spyOnAllFunctions(reportsFacade);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateId',
      physicalDrawings: [],
      version: 2,
      currency: 'USD',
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

  it('should have default report configuration', () => {
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateId',
      physicalDrawings: [],
      version: 2,
    } as Estimate);

    component = TestBed.inject(ReportsComponent);
    const expectedConfig = {
      type: 'report',
      embedUrl: '',
      tokenType: 1,
      accessToken: undefined,
      settings: undefined,
      id: '',
    };

    expect(component.reportConfiguration).toEqual(expectedConfig);
  });

  it('should call createQuotationReport from reports facade when selectedEstimate is set', () => {
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateId',
      physicalDrawings: [],
      version: 2,
    } as Estimate);
    expect(reportsFacade.createQuotationReport).toHaveBeenCalledWith('1111', 'userEstimateId', 'test');
    expect(reportsFacade.createQuotationReport).toHaveBeenCalledTimes(1);
  });

  describe('valid report configuration response', () => {
    it('should update report configuration with response', () => {
      let reportsFacade = TestBed.inject(ReportsFacade);
      const response = {
        embedToken: {
          token: 'token',
        } as EmbedToken,
        id: 'id',
        embedUrl: 'url',
      } as ReportConfiguration;
      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
      (reportsFacade.quotationId$ as BehaviorSubject<string>).next('quotationId');

      expect(component.reportConfiguration.id).toEqual('id');
      expect(component.reportConfiguration.embedUrl).toEqual('url');
      expect(component.reportConfiguration.tokenType).toEqual(pbi.models.TokenType.Embed);
      expect(component.reportConfiguration.settings).toEqual(undefined);
      expect(component.reportConfiguration.type).toEqual('report');
      expect(component.reportConfiguration.parameterValues).toEqual([{ name: 'QuotationId', value: 'quotationId' }]);
      expect(component.reportConfiguration.accessToken).toEqual('token');
    });

    it('should send parameters to report: transloco active language when exists and currency based on estimate currency', () => {
      let translocoService = TestBed.inject(TranslocoService);
      translocoService.getActiveLang = jest.fn().mockReturnValue('en-US');

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        name: 'test',
        estimateid: 'userEstimateId',
        physicalDrawings: [],
        version: 2,
        currency: 'USD',
      } as Estimate);
      component = TestBed.inject(ReportsComponent);

      let reportsFacade = TestBed.inject(ReportsFacade);
      const response = {
        embedToken: {
          token: 'token',
        } as EmbedToken,
        id: 'id',
        embedUrl: 'url',
      } as ReportConfiguration;
      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
      (reportsFacade.quotationId$ as BehaviorSubject<string>).next('quotationId');

      expect(component.reportConfiguration.id).toEqual('id');
      expect(component.reportConfiguration.embedUrl).toEqual('url');
      expect(component.reportConfiguration.tokenType).toEqual(pbi.models.TokenType.Embed);
      expect(component.reportConfiguration.settings).toEqual(undefined);
      expect(component.reportConfiguration.type).toEqual('report');
      expect(component.reportConfiguration.parameterValues).toEqual([{ name: 'QuotationId', value: 'quotationId' }]);
      expect(component.reportConfiguration.parameterValues).toEqual([{ name: 'Language', value: 'en-US' }]);
      expect(component.reportConfiguration.parameterValues).toEqual([{ name: 'Currency', value: '$' }]);
      expect(component.reportConfiguration.accessToken).toEqual('token');
    });
  });

  [null, undefined].forEach((quotationId) => {
    it('should not update configuration report when quotationId is not valid', () => {
      const response = {
        embedToken: {
          token: 'token',
        } as EmbedToken,
        id: 'id',
        embedUrl: 'url',
      } as ReportConfiguration;
      (reportsFacade.quotationId$ as BehaviorSubject<string>).next(quotationId);

      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
      expect(component.reportConfiguration).toEqual({
        accessToken: undefined,
        settings: undefined,
        id: '',
        embedUrl: '',
        tokenType: 1,
        type: 'report',
      });
    });
  });

  [null, undefined].forEach((response) => {
    it('should not update report configuration when config response is not valid', () => {
      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
      expect(component.reportConfiguration).toEqual({
        accessToken: undefined,
        settings: undefined,
        id: '',
        embedUrl: '',
        tokenType: 1,
        type: 'report',
      });
    });
  });

  describe('on refreshTokenSuccess', () => {
    let mockReset;
    let mockEmbed;

    beforeEach(() => {
      mockReset = jest.fn();
      mockEmbed = jest.fn();

      const mockedService = {
        reset: mockReset,
        embed: mockEmbed,
      };

      jest.clearAllMocks();

      // Override the powerBi property
      Object.defineProperty(component, 'powerBi', {
        get: jest.fn().mockReturnValue(mockedService),
      });
    });

    it('should call reset and embed when reportContainer exists', () => {
      // Mock document.getElementById
      const mockElement = {};
      document.getElementById = jest.fn().mockReturnValue(mockElement);
      component.reportConfiguration = { id: 'id', accessToken: 'token' } as IPaginatedReportLoadConfiguration;

      (
        reportsFacade.refreshTokenSuccess$ as BehaviorSubject<
          { embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>
        >
      ).next({ embedToken: { token: '123' } as EmbedToken, type: '[Reports] Refresh Token Success' });

      // Assertions
      expect(document.getElementById).toHaveBeenCalledWith('embedPaginatedReport');
      expect(mockReset).toHaveBeenCalledTimes(1);
      expect(mockReset).toHaveBeenCalledWith(mockElement);
      expect(mockEmbed).toHaveBeenCalledTimes(1);
      expect(mockEmbed).toHaveBeenCalledWith(mockElement, { id: 'id', accessToken: '123' });
    });

    it('should not call reset and embed when reportContainer does not exist', () => {
      // Mock document.getElementById to return null
      document.getElementById = jest.fn().mockReturnValue(null);

      (
        reportsFacade.refreshTokenSuccess$ as BehaviorSubject<
          { embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>
        >
      ).next({ embedToken: { token: '123' } as EmbedToken, type: '[Reports] Refresh Token Success' });

      // Assertions
      expect(document.getElementById).toHaveBeenCalledWith('embedPaginatedReport');
      expect(mockReset).not.toHaveBeenCalled();
      expect(mockEmbed).not.toHaveBeenCalled();
    });
  });

  describe('on destroy', () => {
    it('should call reset report configuration', () => {
      component.ngOnDestroy();
      expect(reportsFacade.resetReportConfiguration).toHaveBeenCalled();
    });
  });
});
