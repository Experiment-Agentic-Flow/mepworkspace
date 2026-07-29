import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';
import { AdminAssistPortalStateService } from './admin-assist-portal-state.service';
import * as AdminAssistActions from '../+state/admin-assist/admin-assist.actions';
import * as ErpRegistrationActions from '../+state/erp-registration/erp-registration.actions';
import * as DistributorOnboardingActions from '../+state/distributor-onboarding/distributor-onboarding.actions';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SummaryCounters } from '../models/admin-assist-service/responses/summary-counters.model';
import { DistributorSummary } from '../models/admin-assist-service/responses/distributor-summary.model';
import { CompanySummary } from '../models/admin-assist-service/responses/company-summary.model';
import { CompanySearchResults } from '../models/admin-assist-service/responses/company-search-results.model';
import * as env from '../../environments/environment';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { SearchDistributorBranches } from '../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanyDetail } from '../models/admin-assist-service/responses/company-detail.model';
import { ToastMessageConfig } from '../models/shared/toast-message-config.model';
import { SpinnerFacade } from '../+state/spinner/spinner.facade';
import { ToastMessageFacade } from '../+state/toast-message/toast-message.facade';
import { PricingConfiguration } from '../models/erp-registration-service/responses/pricing-configuration.model';
import { DistributorErpRegistration } from '../models/erp-registration-service/responses/distributor-erp-registration.model';
import { ErpRegistrationFacade } from '../+state/erp-registration/erp-registration.facade';
import { DistributorOnboardingFacade } from '../+state/distributor-onboarding/distributor-onboarding.facade';
import { UserRoleTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { IntegratedDistributor } from '../models/admin-assist-service/responses/integrated-distributor.model';

describe('AdminAssistPortalStateService', () => {
  let mockDistributorSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 },
    ] as Array<SummaryCounters>,
  } as DistributorSummary;

  let mockCompanySearchResults = {
    itemCount: 2,
    pageNumber: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
    items: [
      { companyId: '1', companyBranchCode: '111', companyName: 'test1', tsoCompanyId: 1 } as CompanySummary,
      { companyId: '2', companyBranchCode: '222', companyName: 'test2', tsoCompanyId: 2 } as CompanySummary,
    ] as CompanySummary[],
  } as CompanySearchResults<CompanySummary>;

  let mockIntegratedDistributorsResults = [
    {
      companyName: 'Test Company',
      parentCompanyName: 'Test Parent Company',
      companyId: 1234,
      parentCompanyId: 12345,
      isIntegratedForPricing: true,
      isIntegratedForProcurement: true,
      directConnectCheckDistributorItems: false,
      directConnectEnabled: true,
      directConnectUseBoomi: false,
      directConnectMethod: 'Direct Connect Method',
      directConnectUseParentProfile: true,
      directConnectRelationshipsCount: 10,
      priceFileRelationshipsCount: 10,
      checkParentDuringSXItemMatch: false,
      sxProEnabled: true,
      transactionalBillingEnabled: false,
      directConnectUrl: 'https://test-url.com',
      itemConfigurationLastProcessedDateTimeUtc: '2024-03-20T10:30:00Z',
    } as IntegratedDistributor,
  ];

  let mockCompanySearchRequest = {
    pagination: { pageNumber: 1, pageSize: 10 },
    companyType: 'Distributor',
    companyStatus: 'Active',
    companyHierarchyLevel: 'Branch',
    textFilterReferences: [],
  } as SearchDistributorBranches;

  let mockDetailCompany = {
    companyId: '1',
    companyBranchCode: '111',
    companyName: 'test1',
    tsoCompanyId: 1,
    companyType: 'Type1',
    cmsAccountCode: 'CMS123',
    companyLogoUrl: 'http://logo.url',
    companyWebsiteUrl: 'http://website.url',
    users: [],
  } as CompanyDetail;

  let mockToastMessageConfig = {
    delay: 5000,
    position: 'top-right',
    type: 'success',
    message: 'Operation completed successfully.',
  } as ToastMessageConfig;

  let mockDistributorErpRegistration = {
    id: '1',
    companyCode: 'COMP123',
    distributorId: 'DIST123',
    pricingConfiguration: {
      priceListId: 'PL1',
      currencyCode: 'USD',
      distributorUrl: 'http://distributor.url',
      erpSystem: 'ERP1',
      pricingEnabled: true,
      pricingErpCode: 'PRC123',
      pricingSource: 'Source1',
    } as PricingConfiguration,
  } as DistributorErpRegistration;

  beforeEach(() => {
    const adminAssistFacadeStub = {
      get companyDetail$() {
        return of(mockDetailCompany);
      },
      get distributorSummary$() {
        return of(mockDistributorSummary);
      },
      get companySearchRequest$() {
        return of(mockCompanySearchRequest);
      },
      get companySearchResults$() {
        return of(mockCompanySearchResults);
      },
      get filteredIntegratedDistributors$() {
        return of(mockIntegratedDistributorsResults);
      },
      get isExtractReportFailure$() {
        return of(new AdminAssistActions.ExtractReportFailure({ error: 'error' }));
      },
      get isLoadCompanyDetailFailure$() {
        return of(new AdminAssistActions.LoadCompanyDetailFailure({ error: 'error' }));
      },
      get isLoadDistributorSummaryFailure$() {
        return of(new AdminAssistActions.LoadDistributorSummaryFailure({ error: 'error' }));
      },
      get isSearchDistributorBranchesFailure$() {
        return of(new AdminAssistActions.SearchDistributorBranchesFailure({ error: 'error' }));
      },
      getCompanyDetail: jest.fn(),
      getDistributorSummary: jest.fn(),
      searchDistributorBranches: jest.fn(),
      resetSearchResultsCache: jest.fn(),
      resetSearchRequestCache: jest.fn(),
      extractReport: jest.fn(),
      filterIntegratedDistributors: jest.fn(),
    };

    const erpRegistrationFacadeStub = {
      get distributorErpRegistration$() {
        return of(mockDistributorErpRegistration);
      },
      get isLoadDistributorErpRegistrationFailure$() {
        return of(new ErpRegistrationActions.LoadDistributorErpRegistrationFailure({ error: 'error' }));
      },
      getDistributorErpRegistration: jest.fn(),
    };

    const distributorOnboardingFacadeStub = {
      get isCreateIntegrationFailure$() {
        return of(new DistributorOnboardingActions.CreateIntegrationFailure({ error: 'error' }));
      },
      get isCreateIntegrationSuccess$() {
        return of(new DistributorOnboardingActions.CreateIntegrationSuccess(undefined));
      },
      get openCreateIntegrationModal$() {
        return of(new DistributorOnboardingActions.OpenCreateIntegrationModal(undefined));
      },
      createIntegration: jest.fn(),
      openCreateIntegrationModal: jest.fn(),
    };

    const mepAuthenticationFacadeStub = {
      get userName$() {
        return of('John Doe');
      },
      get isAuthenticated$() {
        return of(true);
      },
      get validAuthentication$() {
        return of(true);
      },
    };

    const loginOrchestrationFacadeStub = {
      getUserProfile: jest.fn(),
      userProfile$: of({
        userId: 123,
        emailAddress: 'john_doe@trimble.com',
        firstName: 'john',
        lastName: 'doe',
        userRoleTypes: [UserRoleTypeEnum.InternalCompanyDeveloper],
      }),
    };

    const spinnerFacadeStub = {
      get showSpinner$() {
        return of(true);
      },
      showSpinner: jest.fn(),
      hideSpinner: jest.fn(),
    };

    const toastMessageFacadeStub = {
      showToastMessage: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AdminAssistPortalStateService,
        { provide: SpinnerFacade, useFactory: () => spinnerFacadeStub },
        { provide: ToastMessageFacade, useFactory: () => toastMessageFacadeStub },
        { provide: AdminAssistFacade, useFactory: () => adminAssistFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticationFacadeStub },
        { provide: LoginOrchestrationFacade, useFactory: () => loginOrchestrationFacadeStub },
        { provide: ErpRegistrationFacade, useFactory: () => erpRegistrationFacadeStub },
        { provide: DistributorOnboardingFacade, useFactory: () => distributorOnboardingFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    expect(subject).toBeTruthy();
  });

  it('should assign sourcingReportsUrl from environment', () => {
    const service = TestBed.inject(AdminAssistPortalStateService);
    jest.mock('../../environments/environment', () => ({
      environment: {
        sourcingReportsUrl: 'https://example.com/sourcing-reports',
      },
    }));

    expect(service.sourcingReportsUrl).toBe(env.environment.sourcingReportsUrl);
  });

  it('should assign tradeServiceUrl from environment', () => {
    const service = TestBed.inject(AdminAssistPortalStateService);
    jest.mock('../../environments/environment', () => ({
      environment: {
        tradeServiceUrl: 'https://example.com/trade-service',
      },
    }));

    expect(service.tradeServiceUrl).toBe(env.environment.tradeServiceUrl);
  });

  it('should provide the spinner value from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.showSpinner$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should provide the companyDetail from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.companyDetail$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockDetailCompany);
  });

  it('should provide the distributorErpRegistration from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.distributorErpRegistration$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockDistributorErpRegistration);
  });

  it('should provide the distributorSummary from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.distributorSummary$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockDistributorSummary);
  });

  it('should provide the companySearchRequest from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.companySearchRequest$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockCompanySearchRequest);
  });

  it('should provide the companySearchResults from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.companySearchResults$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockCompanySearchResults);
  });

  it('should provide the integratedDistributorsResult from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.integratedDistributorsResults$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockIntegratedDistributorsResults);
  });

  it('should provide the userName from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.userName$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('John Doe');
  });

  it('should provide the isAuthenticated from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.isAuthenticated$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should provide the validAuthentication from facade', () => {
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const emits = [];
    subject.validAuthentication$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should emit LoadCompanyDetailFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new AdminAssistActions.LoadCompanyDetailFailure({ error: 'error' });

    subject.isLoadCompanyDetailFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit LoadDistributorErpRegistrationFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new ErpRegistrationActions.LoadDistributorErpRegistrationFailure({ error: 'error' });

    subject.isLoadDistributorErpRegistrationFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit LoadDistributorSummaryFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new AdminAssistActions.LoadDistributorSummaryFailure({ error: 'error' });

    subject.isLoadDistributorSummaryFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit SearchDistributorBranchesFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new AdminAssistActions.SearchDistributorBranchesFailure({ error: 'error' });

    subject.isSearchDistributorBranchesFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit the ExtractReportFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new AdminAssistActions.ExtractReportFailure({ error: 'error' });

    subject.isExtractReportFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit CreateIntegrationFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new DistributorOnboardingActions.CreateIntegrationFailure({ error: 'error' });

    subject.isCreateIntegrationFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit CreateIntegrationSuccess action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new DistributorOnboardingActions.CreateIntegrationSuccess(undefined);

    subject.isCreateIntegrationSuccess$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should emit OpenCreateIntegrationModal action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistPortalStateService);
    const action = new DistributorOnboardingActions.OpenCreateIntegrationModal(undefined);

    subject.openCreateIntegrationModal$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should call showSpinner operation from SpinnerFacade', () => {
    const spinnerFacade = TestBed.inject(SpinnerFacade);
    jest.spyOn(spinnerFacade, 'showSpinner');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.showSpinner();
    expect(spinnerFacade.showSpinner).toHaveBeenCalled();
  });

  it('should call hideSpinner operation from SpinnerFacade', () => {
    const spinnerFacade = TestBed.inject(SpinnerFacade);
    jest.spyOn(spinnerFacade, 'hideSpinner');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.hideSpinner();
    expect(spinnerFacade.hideSpinner).toHaveBeenCalled();
  });

  it('should call showToastMessage operation from ToastMessageFacade', () => {
    const toastMessageFacade = TestBed.inject(ToastMessageFacade);
    jest.spyOn(toastMessageFacade, 'showToastMessage');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.showToastMessage(mockToastMessageConfig);
    expect(toastMessageFacade.showToastMessage).toHaveBeenCalled();
  });

  it('should call getUserProfile operation from AdminAssistFacade', () => {
    const loginOrchestrationFacade = TestBed.inject(LoginOrchestrationFacade);
    jest.spyOn(loginOrchestrationFacade, 'getUserProfile');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.getUserProfile();
    expect(loginOrchestrationFacade.getUserProfile).toHaveBeenCalled();
  });

  it('should provide the userProfile from facade', () => {
    const subject = TestBed.inject(LoginOrchestrationFacade);
    const emits = [];
    subject.userProfile$.subscribe((e) => emits.push(e));

    expect(emits[0].userId).toEqual(123);
    expect(emits[0].emailAddress).toEqual('john_doe@trimble.com');
    expect(emits[0].firstName).toEqual('john');
    expect(emits[0].lastName).toEqual('doe');
    expect(emits[0].userRoleTypes).toEqual([UserRoleTypeEnum.InternalCompanyDeveloper]);
  });

  it('should call resetSearchRequestCache operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'resetSearchRequestCache');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.resetSearchRequestCache();

    expect(adminAssistFacade.resetSearchRequestCache).toHaveBeenCalled();
  });

  it('should call resetSearchResultsCache operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'resetSearchResultsCache');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.resetSearchResultsCache();

    expect(adminAssistFacade.resetSearchResultsCache).toHaveBeenCalled();
  });

  it('should call getCompanyDetail operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'getCompanyDetail');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.getCompanyDetail('fake-company-id');

    expect(adminAssistFacade.getCompanyDetail).toHaveBeenCalledWith('fake-company-id');
  });

  it('should call getDistributorErpRegistration operation from ErpRegistrationFacade', () => {
    const erpRegistrationFacade = TestBed.inject(ErpRegistrationFacade);
    jest.spyOn(erpRegistrationFacade, 'getDistributorErpRegistration');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.getDistributorErpRegistration('fake-id');

    expect(erpRegistrationFacade.getDistributorErpRegistration).toHaveBeenCalledWith('fake-id');
  });

  it('should call getDistributorSummary operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'getDistributorSummary');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.getDistributorSummary();

    expect(adminAssistFacade.getDistributorSummary).toHaveBeenCalled();
  });

  it('should call searchDistributorBranches operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'searchDistributorBranches');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.searchDistributorBranches(undefined);

    expect(adminAssistFacade.searchDistributorBranches).toHaveBeenCalled();
  });

  it('should call extractReport operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'extractReport');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.extractReport(undefined);

    expect(adminAssistFacade.extractReport).toHaveBeenCalled();
  });

  it('should call filterIntegratedDistributors operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'filterIntegratedDistributors');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.filterIntegratedDistributors(undefined);

    expect(adminAssistFacade.filterIntegratedDistributors).toHaveBeenCalled();
  });

  it('should call openCreateIntegrationModal operation from DistributorOnboardingFacade', () => {
    const distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
    jest.spyOn(distributorOnboardingFacade, 'openCreateIntegrationModal');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.openCreateIntegrationModal(undefined);

    expect(distributorOnboardingFacade.openCreateIntegrationModal).toHaveBeenCalledWith(undefined);
  });

  it('should call createIntegration operation from DistributorOnboardingFacade', () => {
    const distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
    jest.spyOn(distributorOnboardingFacade, 'createIntegration');

    const subject = TestBed.inject(AdminAssistPortalStateService);
    subject.createIntegration(undefined);

    expect(distributorOnboardingFacade.createIntegration).toHaveBeenCalledWith(undefined);
  });
});
