import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ReportEmbedSetupService, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { Subject } from 'rxjs';
import { ReportsComponent } from './reports.component';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportsFacade: ReportsFacade;
  let setupService: ReportEmbedSetupService;
  let authenticateApi: AuthenticateApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let router: Router;

  let embedConfigSubject: Subject<IPaginatedReportLoadConfiguration>;
  let refreshTokenSuccessSubject: Subject<{ embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>>;
  let tokenRefreshSubject: Subject<void>;
  let createQuotationReportFailureSubject: Subject<
    { error: unknown } & Action<'[Reports] Get Report Embed Config Failure'>
  >;

  const buildCompanyDetails = (overrides: Partial<CompanyDetails> = {}): CompanyDetails =>
    ({
      id: '',
      tenant: '',
      companyName: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      country: '',
      stateProvince: '',
      postalCode: '',
      companyLogoDetails: { fileId: '' },
      ...overrides,
    }) as CompanyDetails;

  const buildEmbedConfig = (
    overrides: Partial<IPaginatedReportLoadConfiguration> = {}
  ): IPaginatedReportLoadConfiguration =>
    ({
      type: 'report',
      embedUrl: 'https://example.com/embed',
      tokenType: pbi.models.TokenType.Embed,
      accessToken: 'embed-token',
      id: 'report-id',
      parameterValues: [
        { name: 'Language', value: 'en-US' },
        { name: 'AccessToken', value: 'old-access-token' },
      ],
      ...overrides,
    }) as IPaginatedReportLoadConfiguration;

  function configureComponent(companyDetails: CompanyDetails | null | undefined = buildCompanyDetails()): void {
    TestBed.resetTestingModule();

    embedConfigSubject = new Subject<IPaginatedReportLoadConfiguration>();
    refreshTokenSuccessSubject = new Subject<{ embedToken: EmbedToken } & Action<'[Reports] Refresh Token Success'>>();
    tokenRefreshSubject = new Subject<void>();
    createQuotationReportFailureSubject = new Subject<
      { error: unknown } & Action<'[Reports] Get Report Embed Config Failure'>
    >();

    reportsFacade = MockService(ReportsFacade, {
      refreshTokenSuccess$: refreshTokenSuccessSubject.asObservable(),
      createQuotationReportFailure$: createQuotationReportFailureSubject.asObservable(),
      resetReportConfiguration: jest.fn(),
    });

    setupService = MockService(ReportEmbedSetupService, {
      initialize: jest.fn(),
      cleanup: jest.fn(),
      embedConfig$: embedConfigSubject.asObservable(),
    });

    authenticateApi = MockService(AuthenticateApi, {
      accessToken: signal('mock-access-token'),
      tokenRefreshSuccess$: tokenRefreshSubject.asObservable(),
    });

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      applicationSettings: signal({ tenant: 'test-customer-id' } as ApplicationSettings),
      loadCompanyDetails: jest.fn(),
      companyDetails: signal(companyDetails),
    });

    router = MockService(Router, {
      navigate: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        ReportsComponent,
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: ReportEmbedSetupService, useValue: setupService },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: Router, useValue: router },
      ],
    });

    component = TestBed.inject(ReportsComponent);
  }

  function mockPowerBiEmbed(containerExists = true): { reset: jest.Mock; embed: jest.Mock } {
    const reset = jest.fn();
    const embed = jest.fn();

    Object.defineProperty(component as any, 'powerBi', {
      get: jest.fn().mockReturnValue({ reset, embed }),
    });

    document.getElementById = jest
      .fn()
      .mockReturnValue(containerExists ? ({ id: 'embedPaginatedReport' } as any) : null);

    return { reset, embed };
  }

  beforeEach(() => {
    configureComponent();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default report configuration', () => {
    expect(component.reportConfiguration).toEqual({
      type: 'report',
      embedUrl: '',
      tokenType: pbi.models.TokenType.Embed,
      accessToken: '',
      id: '',
    });
  });

  it('should load company details and initialize setup service on construction', () => {
    expect(applicationSettingsApi.loadCompanyDetails).toHaveBeenCalledWith('test-customer-id');
    expect(setupService.initialize).toHaveBeenCalled();
  });

  it('should apply embed config from setup service and hide spinner', () => {
    const cfg = buildEmbedConfig();
    const powerBi = mockPowerBiEmbed(true);

    embedConfigSubject.next(cfg);

    expect(component.reportConfiguration).toEqual(cfg);
    expect(component.isSpinnerVisible).toBeFalsy();
    expect(document.getElementById).toHaveBeenCalledWith('embedPaginatedReport');
    expect(powerBi.reset).toHaveBeenCalledTimes(1);
    expect(powerBi.embed).toHaveBeenCalledWith({ id: 'embedPaginatedReport' }, cfg);
  });

  it('should not reset/embed report when report container does not exist', () => {
    const cfg = buildEmbedConfig();
    const powerBi = mockPowerBiEmbed(false);

    embedConfigSubject.next(cfg);

    expect(powerBi.reset).not.toHaveBeenCalled();
    expect(powerBi.embed).not.toHaveBeenCalled();
  });

  it('should update report access token on refreshTokenSuccess and re-embed', () => {
    component.reportConfiguration = buildEmbedConfig({ accessToken: 'old-token' });
    const powerBi = mockPowerBiEmbed(true);

    refreshTokenSuccessSubject.next({
      embedToken: { token: 'new-token' } as EmbedToken,
      type: '[Reports] Refresh Token Success',
    });

    expect(component.reportConfiguration.accessToken).toEqual('new-token');
    expect(powerBi.reset).toHaveBeenCalledTimes(1);
    expect(powerBi.embed).toHaveBeenCalledTimes(1);
  });

  it('should update AccessToken parameter on authenticate token refresh and re-embed', () => {
    component.reportConfiguration = buildEmbedConfig({
      parameterValues: [
        { name: 'Language', value: 'en-US' },
        { name: 'AccessToken', value: 'old-access-token' },
      ],
    });
    authenticateApi.accessToken = signal('new-access-token');
    const powerBi = mockPowerBiEmbed(true);

    tokenRefreshSubject.next();

    const accessTokenParam = component.reportConfiguration.parameterValues?.find((p) => p.name === 'AccessToken');
    expect(accessTokenParam?.value).toEqual('new-access-token');
    expect(powerBi.reset).toHaveBeenCalledTimes(1);
    expect(powerBi.embed).toHaveBeenCalledTimes(1);
  });

  it('should re-embed on authenticate token refresh even when parameterValues are missing', () => {
    component.reportConfiguration = buildEmbedConfig({ parameterValues: undefined });
    authenticateApi.accessToken = signal('new-access-token');
    const powerBi = mockPowerBiEmbed(true);

    tokenRefreshSubject.next();

    expect(powerBi.reset).toHaveBeenCalledTimes(1);
    expect(powerBi.embed).toHaveBeenCalledTimes(1);
  });

  it('should handle createQuotationReportFailure by logging error and hiding spinner', () => {
    component.isSpinnerVisible = true;
    const mockError = { message: 'failed' };

    createQuotationReportFailureSubject.next({
      error: mockError,
      type: '[Reports] Get Report Embed Config Failure',
    });

    expect(console.error).toHaveBeenCalledWith('Error creating report:', mockError);
    expect(component.isSpinnerVisible).toBe(false);
  });

  it('should call reset report configuration and setup cleanup on destroy', () => {
    component.ngOnDestroy();

    expect(reportsFacade.resetReportConfiguration).toHaveBeenCalled();
    expect(setupService.cleanup).toHaveBeenCalled();
  });

  it('should close snackbar', () => {
    component.isShowWarningCompanyDetails = true;

    component.closeSnackbar();

    expect(component.isShowWarningCompanyDetails).toBe(false);
  });

  it('should open settings with companyDetails section query param', () => {
    component.openSettings();

    expect(router.navigate).toHaveBeenCalledWith(['/settings'], {
      queryParams: { section: 'companyDetails' },
    });
  });

  describe('company details snackbar warning', () => {
    it('should show warning when company details are missing', fakeAsync(() => {
      configureComponent(null);

      tick();

      expect(component.isShowWarningCompanyDetails).toBe(true);
    }));

    it('should show warning when all company details fields are empty', fakeAsync(() => {
      configureComponent(buildCompanyDetails());

      tick();

      expect(component.isShowWarningCompanyDetails).toBe(true);
    }));

    [
      { name: 'companyName', value: 'company' },
      { name: 'addressLine1', value: 'line1' },
      { name: 'addressLine2', value: 'line2' },
      { name: 'city', value: 'city' },
      { name: 'country', value: 'country' },
      { name: 'stateProvince', value: 'state' },
      { name: 'postalCode', value: 'postal' },
    ].forEach((testCase) => {
      it(`should hide warning when ${testCase.name} is present`, fakeAsync(() => {
        configureComponent(buildCompanyDetails({ [testCase.name]: testCase.value } as Partial<CompanyDetails>));

        tick();

        expect(component.isShowWarningCompanyDetails).toBe(false);
      }));
    });

    it('should hide warning when company logo file id is present', fakeAsync(() => {
      configureComponent(buildCompanyDetails({ companyLogoDetails: { fileId: 'file-id' } as any }));

      tick();

      expect(component.isShowWarningCompanyDetails).toBe(false);
    }));
  });
});
