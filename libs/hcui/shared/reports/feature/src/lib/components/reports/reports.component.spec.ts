import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EmbedToken, ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Currency } from '@hcworkspace/shared/utilities/region';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { BehaviorSubject, Subject } from 'rxjs';
import { ReportsComponent } from './reports.component';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportsFacade: ReportsFacade;
  let estimatesApi: EstimatesApi;
  let activatedRoute: ActivatedRoute;
  let authenticateApi: AuthenticateApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let tokenRefreshSubject: Subject<void>;
  let companyDetails: CompanyDetails;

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
    tokenRefreshSubject = new Subject<void>();

    authenticateApi = MockService(AuthenticateApi, {
      accessToken: signal('mock-access-token'),
    });
    authenticateApi.tokenRefreshSuccess$ = tokenRefreshSubject.asObservable();

    companyDetails = {
      id: '',
      tenant: '',
      companyName: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
    };
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      applicationSettings: signal({ tenant: 'test-customer-id' } as ApplicationSettings),
      loadCompanyDetails: jest.fn(),
      companyDetails: signal(companyDetails),
    });

    activatedRoute = {
      queryParams: new BehaviorSubject({}),
    } as any;

    const router: Router = {
      navigate: () => {},
    } as any;

    TestBed.configureTestingModule({
      imports: [
        TranslocoModule,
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
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: Router, useFactory: () => router },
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
        { name: 'Currency', value: '$' },
        { name: 'UserEstimateId', value: 'userEstimateId' },
        { name: 'TotalPrice', value: '100' },
        { name: 'EstimateName', value: 'test' },
        { name: 'WbsCategory', value: null },
        { name: 'CustomerId', value: 'test-customer-id' },
      ]);
      expect(component.reportConfiguration.accessToken).toEqual('token');
    });

    [{ lang: 'en-GB' }, { lang: 'en-US' }].forEach((testCase) => {
      describe(`estimation language`, () => {
        beforeEach(() => {
          TestBed.resetTestingModule();

          authenticateApi = MockService(AuthenticateApi, {
            accessToken: signal('mock-access-token'),
          });
          authenticateApi.tokenRefreshSuccess$ = new Subject<void>();

          applicationSettingsApi = MockService(ApplicationSettingsApi, {
            applicationSettings: signal({ tenant: 'test-customer-id' } as ApplicationSettings),

            loadCompanyDetails: jest.fn(),
            companyDetails: signal({
              id: '1',
              tenant: 'tenant-1',
              companyName: 'Test Company',
              addressLine1: '123 Test St',
              addressLine2: '',
              city: 'Test City',
              stateProvince: 'Test State',
              postalCode: '12345',
            }),
          });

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
              { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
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
            { name: 'Currency', value: '$' },
            { name: 'UserEstimateId', value: 'userEstimateId' },
            { name: 'TotalPrice', value: '100' },
            { name: 'EstimateName', value: 'test' },
            { name: 'WbsCategory', value: null },
            { name: 'CustomerId', value: 'test-customer-id' },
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

    describe('WbsCategory query parameter', () => {
      it('should set wbsCategory from valid BreakdownType query parameter', () => {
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
          name: 'WbsCategory',
          value: BreakdownType.System,
        });
      });

      it('should set wbsCategory to null for invalid BreakdownType query parameter', () => {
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
          name: 'WbsCategory',
          value: null,
        });
      });

      it('should set wbsCategory to null when no type query parameter is provided', () => {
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
          name: 'WbsCategory',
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

    window.Intl.NumberFormat = mockNumberFormat as any;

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

  describe('mepAuthenticateApi.tokenRefreshSuccess$', () => {
    let mockReset;
    let mockEmbed;
    beforeEach(() => {
      component.reportConfiguration = {
        type: 'report',
        embedUrl: 'https://example.com/embed',
        tokenType: 1,
        accessToken: 'old-token',
        id: 'report-id-123',
        parameterValues: [
          { name: 'Language', value: 'en-US' },
          { name: 'EstimateId', value: 'estimate-123' },
          { name: 'AccessToken', value: 'old-access-token' },
          { name: 'Currency', value: '$' },
        ],
      };
      const mockContainer = document.createElement('div');
      mockContainer.id = 'embedPaginatedReport';
      document.body.appendChild(mockContainer);
      mockReset = jest.fn();
      mockEmbed = jest.fn();

      const mockedService = {
        reset: mockReset,
        embed: mockEmbed,
      };
      jest.clearAllMocks();

      const mockElement = {
        remove: jest.fn(),
      };
      document.getElementById = jest.fn().mockReturnValue(mockElement);

      Object.defineProperty(component, 'powerBi', {
        get: jest.fn().mockReturnValue(mockedService),
      });
    });

    afterEach(() => {
      const container = document.getElementById('embedPaginatedReport');
      if (container) {
        container.remove();
      }
    });

    it('should update AccessToken parameter when token refresh succeeds', () => {
      const newAccessToken = 'new-access-token-456';
      authenticateApi.accessToken = signal(newAccessToken);

      tokenRefreshSubject.next();

      const accessTokenParam = component.reportConfiguration.parameterValues?.find(
        (param) => param.name === 'AccessToken'
      );
      expect(accessTokenParam?.value).toBe(newAccessToken);
    });

    it('should call resetAndEmbedReport with reset and embed when reportContainer exists', () => {
      jest.spyOn(component as any, 'resetAndEmbedReport');
      const newAccessToken = 'new-access-token-456';
      authenticateApi.accessToken = signal(newAccessToken);
      tokenRefreshSubject.next();
      // Assertions
      expect(component['resetAndEmbedReport']).toHaveBeenCalledTimes(1);
      expect(document.getElementById).toHaveBeenCalledWith('embedPaginatedReport');
      expect(mockReset).toHaveBeenCalledTimes(1);
      expect(mockEmbed).toHaveBeenCalledTimes(1);
    });

    it('should not call reset and embed when reportContainer does not exist', () => {
      document.getElementById = jest.fn().mockReturnValue(null);
      const newAccessToken = 'new-access-token-456';
      authenticateApi.accessToken = signal(newAccessToken);
      tokenRefreshSubject.next();

      expect(document.getElementById).toHaveBeenCalledWith('embedPaginatedReport');
      expect(mockReset).toHaveBeenCalledTimes(0);
      expect(mockEmbed).toHaveBeenCalledTimes(0);
    });
  });

  describe('closeSnackbar', () => {
    it('should set isShowWarningCompanyDetails to false', () => {
      component.isShowWarningCompanyDetails = true;

      component.closeSnackbar();

      expect(component.isShowWarningCompanyDetails).toBe(false);
    });
  });

  describe('openSettings', () => {
    it('should navigate to settings with companyDetails section query parameter', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      component.openSettings();

      expect(navigateSpy).toHaveBeenCalledWith(['/settings'], {
        queryParams: { section: 'companyDetails' },
      });
    });
  });

  describe('company details snackbar warning', () => {
    function setupCompanyDetails(incompleteCompanyDetails: CompanyDetails) {
      TestBed.resetTestingModule();

      applicationSettingsApi = MockService(ApplicationSettingsApi, {
        applicationSettings: signal({ tenant: 'test-customer-id' } as ApplicationSettings),
        loadCompanyDetails: jest.fn(),
        companyDetails: signal(incompleteCompanyDetails),
      });
      TestBed.configureTestingModule({
        imports: [
          TranslocoModule,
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
          { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
          { provide: Router, useFactory: () => ({ navigate: () => {} }) },
        ],
      }).compileComponents();

      component = TestBed.inject(ReportsComponent);
    }

    it('should show company details warning when all company details fields are empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        companyLogoDetails: { fileId: '' },
      };

      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(true);
    }));

    it('should show company details warning when company details object is undefined', fakeAsync(() => {
      setupCompanyDetails(undefined);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(true);
    }));

    it('should not show company details warning when companyName is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: 'company',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
      };

      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when addressLine1 is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: 'addressLine1',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
      };

      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when addressLine2 is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: 'addressLine2',
        city: '',
        stateProvince: '',
        postalCode: '',
      };

      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when city is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: '',
        city: 'city',
        stateProvince: '',
        postalCode: '',
      };
      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when stateProvince is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',

        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: 'stateProvince',
        postalCode: '',
      };
      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when postalCode is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: 'postalCode',
      };
      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));

    it('should not show company details warning when companyLogoDetails.fileId is not empty', fakeAsync(() => {
      const incompleteCompanyDetails = {
        id: '',
        tenant: '',
        companyName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        companyLogoDetails: { fileId: 'fileId' },
      };

      setupCompanyDetails(incompleteCompanyDetails);
      tick();
      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));
  });
});
