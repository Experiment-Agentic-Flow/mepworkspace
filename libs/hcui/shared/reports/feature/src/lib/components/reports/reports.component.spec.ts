import { TestBed } from '@angular/core/testing';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EmbedToken, ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Currency } from '@hcworkspace/shared/utilities/region';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { BehaviorSubject } from 'rxjs';
import { ReportsComponent } from './reports.component';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { signal } from '@angular/core';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { REPORTS_MANAGER_SERVICE_BASE_URI } from '@hcworkspace/hcui/shared/reports/tokens';
import { ActivatedRoute } from '@angular/router';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportsFacade: ReportsFacade;
  let estimatesApi: EstimatesApi;
  let activatedRoute: ActivatedRoute;
  const mockEstimateLineItemBaseURI = 'https://test-eli-url.com/api';
  const mockCloseoutBaseURI = 'https://test-closeout-url.com/api';
  const mockReportsBaseURI = 'https://test-reports-url.com/api';

  beforeEach(() => {
    reportsFacade = MockService(ReportsFacade);
    reportsFacade.reportConfiguration$ = new BehaviorSubject<ReportConfiguration>(null);
    reportsFacade.refreshTokenSuccess$ = new BehaviorSubject<
      { embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>
    >({ embedToken: {} as EmbedToken, type: '[Reports] Refresh Token Success' });

    reportsFacade.closeoutFinalPrice$ = new BehaviorSubject<number>(100);

    spyOnAllFunctions(reportsFacade);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = new BehaviorSubject<Estimate>(null);

    const authenticateApi = {
      get accessToken() {
        return signal('mock-access-token');
      },
    };

    activatedRoute = {
      queryParams: new BehaviorSubject({}),
    } as any;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en-US', 'en-GB'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        ReportsComponent,
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useValue: mockEstimateLineItemBaseURI },
        {
          provide: CLOSEOUT_CONFIG_BASE_URI,
          useValue: mockCloseoutBaseURI,
        },
        {
          provide: REPORTS_MANAGER_SERVICE_BASE_URI,
          useValue: mockReportsBaseURI,
        },
      ],
    }).compileComponents();
    component = TestBed.inject(ReportsComponent);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default report configuration', () => {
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

  describe('on reportConfiguration$ emit', () => {
    it('should update report configuration with response', () => {
      (activatedRoute.queryParams as BehaviorSubject<any>).next({});

      const response = {
        embedToken: {
          token: 'token',
        } as EmbedToken,
        id: 'id',
        embedUrl: 'url',
      } as ReportConfiguration;

      // Set estimateId in the component
      (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
        id: '1111',
        name: 'test',
        estimateid: 'userEstimateId',
        physicalDrawings: [],
        version: 2,
        currency: Currency.USD,
      } as Estimate);

      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

      reportsFacade.closeoutFinalPrice$ = new BehaviorSubject<number>(100);

      expect(component.reportConfiguration.id).toEqual('id');
      expect(component.reportConfiguration.embedUrl).toEqual('url');
      expect(component.reportConfiguration.tokenType).toEqual(pbi.models.TokenType.Embed);
      expect(component.reportConfiguration.settings).toEqual(undefined);
      expect(component.reportConfiguration.type).toEqual('report');
      expect(component.reportConfiguration.parameterValues).toEqual([
        { name: 'Language', value: 'en-US' },
        { name: 'EstimateId', value: '1111' },
        { name: 'AccessToken', value: 'mock-access-token' },
        { name: 'EliURL', value: mockEstimateLineItemBaseURI },
        { name: 'CloseoutURL', value: mockCloseoutBaseURI },
        { name: 'ReportsURL', value: mockReportsBaseURI },
        { name: 'Currency', value: '$' },
        { name: 'UserEstimateId', value: 'userEstimateId' },
        { name: 'TotalPrice', value: '100' },
        { name: 'EstimateName', value: 'test' },
        { name: 'WbsCategoryName', value: null },
      ]);
      expect(component.reportConfiguration.accessToken).toEqual('token');
    });

    [{ lang: 'en-GB' }, { lang: 'en-US' }].forEach((testCase) => {
      describe(`estimation language`, () => {
        beforeEach(() => {
          TestBed.resetTestingModule();

          const authenticateApi = {
            get accessToken() {
              return signal('mock-access-token');
            },
          };
          TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en-US', 'en-GB'],
                  defaultLang: testCase.lang,
                },
              }),
            ],
            providers: [
              ReportsComponent,
              { provide: ReportsFacade, useValue: reportsFacade },
              { provide: EstimatesApi, useValue: estimatesApi },
              { provide: AuthenticateApi, useValue: authenticateApi },
              { provide: ActivatedRoute, useValue: activatedRoute },
              { provide: ESTIMATE_LINE_ITEM_BASE_URI, useValue: mockEstimateLineItemBaseURI },
              {
                provide: CLOSEOUT_CONFIG_BASE_URI,
                useValue: mockCloseoutBaseURI,
              },
              {
                provide: REPORTS_MANAGER_SERVICE_BASE_URI,
                useValue: mockReportsBaseURI,
              },
            ],
          }).compileComponents();
        });
        it(`should update report configuration with language:${testCase.lang}`, () => {
          (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
            id: '1111',
            name: 'test',
            estimateid: 'userEstimateId',
            physicalDrawings: [],
            version: 2,
            currency: Currency.USD,
          } as Estimate);

          const response = {
            embedToken: {
              token: 'token',
            } as EmbedToken,
            id: 'id',
            embedUrl: 'url',
          } as ReportConfiguration;

          (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

          component = TestBed.inject(ReportsComponent);

          expect(component.reportConfiguration.parameterValues).toEqual([
            { name: 'Language', value: testCase.lang },
            { name: 'EstimateId', value: '1111' },
            { name: 'AccessToken', value: 'mock-access-token' },
            { name: 'EliURL', value: mockEstimateLineItemBaseURI },
            { name: 'CloseoutURL', value: mockCloseoutBaseURI },
            { name: 'ReportsURL', value: mockReportsBaseURI },
            { name: 'Currency', value: '$' },
            { name: 'UserEstimateId', value: 'userEstimateId' },
            { name: 'TotalPrice', value: '100' },
            { name: 'EstimateName', value: 'test' },
            { name: 'WbsCategoryName', value: null },
          ]);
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

    it('should close spinner when report configuration is updated', () => {
      component.isSpinnerVisible = true;
      const response = {
        embedToken: {
          token: 'token',
        } as EmbedToken,
        id: 'id',
        embedUrl: 'url',
      } as ReportConfiguration;
      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
      (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
        id: '1111',
        name: 'test',
        estimateid: 'userEstimateId',
        physicalDrawings: [],
        version: 2,
        currency: Currency.USD,
      } as Estimate);

      (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

      reportsFacade.closeoutFinalPrice$ = new BehaviorSubject<number>(100);

      expect(component.isSpinnerVisible).toBeFalsy();
    });

    describe('WbsCategoryName query parameter', () => {
      it('should set wbsCategoryName from valid BreakdownType query parameter', () => {
        (activatedRoute.queryParams as BehaviorSubject<any>).next({ type: BreakdownType.System });

        const response = {
          embedToken: {
            token: 'token',
          } as EmbedToken,
          id: 'id',
          embedUrl: 'url',
        } as ReportConfiguration;

        (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
          id: '1111',
          name: 'test',
          estimateid: 'userEstimateId',
          physicalDrawings: [],
          version: 2,
          currency: Currency.USD,
        } as Estimate);

        (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

        expect(component.reportConfiguration.parameterValues).toContainEqual({
          name: 'WbsCategoryName',
          value: BreakdownType.System,
        });
      });

      it('should set wbsCategoryName to null for invalid BreakdownType query parameter', () => {
        (activatedRoute.queryParams as BehaviorSubject<any>).next({ type: 'InvalidType' });

        const response = {
          embedToken: {
            token: 'token',
          } as EmbedToken,
          id: 'id',
          embedUrl: 'url',
        } as ReportConfiguration;

        (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
          id: '1111',
          name: 'test',
          estimateid: 'userEstimateId',
          physicalDrawings: [],
          version: 2,
          currency: Currency.USD,
        } as Estimate);

        (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

        expect(component.reportConfiguration.parameterValues).toContainEqual({
          name: 'WbsCategoryName',
          value: null,
        });
      });

      it('should set wbsCategoryName to null when no type query parameter is provided', () => {
        (activatedRoute.queryParams as BehaviorSubject<any>).next({});

        const response = {
          embedToken: {
            token: 'token',
          } as EmbedToken,
          id: 'id',
          embedUrl: 'url',
        } as ReportConfiguration;

        (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
          id: '1111',
          name: 'test',
          estimateid: 'userEstimateId',
          physicalDrawings: [],
          version: 2,
          currency: Currency.USD,
        } as Estimate);

        (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);

        expect(component.reportConfiguration.parameterValues).toContainEqual({
          name: 'WbsCategoryName',
          value: null,
        });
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

  it('should call authenticateApi.accessToken method', () => {
    // Mock Intl.NumberFormat
    const mockFormatToParts = jest.fn().mockReturnValue([{ type: 'currency', value: 'USD' }]);

    const mockNumberFormat = jest.fn().mockReturnValue({
      formatToParts: mockFormatToParts,
    });

    global.Intl.NumberFormat = mockNumberFormat as any;

    const authenticateApi = TestBed.inject(AuthenticateApi);
    jest.spyOn(authenticateApi, 'accessToken').mockImplementation(signal('mock-access-token'));

    const response = {
      embedToken: {
        token: 'token',
      } as EmbedToken,
      id: 'id',
      embedUrl: 'url',
    } as ReportConfiguration;

    // Set estimateId in the component
    (estimatesApi.selectedEstimate$ as BehaviorSubject<Estimate>).next({
      id: '1111',
      name: 'test',
      estimateid: 'userEstimateId',
      physicalDrawings: [],
      version: 2,
      currency: Currency.USD,
    } as Estimate);

    (reportsFacade.reportConfiguration$ as BehaviorSubject<ReportConfiguration>).next(response);
    (reportsFacade.closeoutFinalPrice$ as BehaviorSubject<number>).next(100);

    expect(authenticateApi.accessToken).toHaveBeenCalled();
  });
});
