import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  GetSession,
  MepAuthenticateActionTypes,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  applicationSettingsFailure,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import * as OrchestrationActions from '../orchestration.actions';
import { LoginEffects } from './login.effects';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let customerFacade: CustomerFacade;
  let featureFlagApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;
  let router: Router;
  let estimatesFacade: EstimatesFacade;
  let estimatesApi: EstimatesApi;
  let mepDialogService: MepDialogService;
  let projectsApi: ProjectsApi;
  let livecountJobsFacade: LivecountJobsFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade);
    customerFacade.customer$ = EMPTY;
    customerFacade.sku$ = EMPTY;

    estimatesFacade = {
      selectedEstimate$: of({}),
    } as EstimatesFacade;

    featureFlagApi = <any>{
      featureFlagData$: EMPTY,
    };

    router = MockService(Router);
    jest.spyOn(router, 'navigate');

    authenticateApi = MockService(AuthenticateApi, {
      hasIdToken$: EMPTY,
    });

    projectsApi = MockService(ProjectsApi, {
      deletedProjectsIds$: of([]),
    });

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateProjectId$: EMPTY,
    });

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      isOnEditJob: signal(false),
      pendingJobToSelect: signal(undefined),
      selectPendingJob: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        LoginEffects,
        { provide: Router, useValue: router },
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },

        provideMockActions(() => actions$),
      ],
    });
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    const subject: LoginEffects = TestBed.inject(LoginEffects);
    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to home page, if there is no pending job to select', (done) => {
      livecountJobsFacade.pendingJobToSelect.set(undefined);

      actions$ = of(LicenseActions.sameCustomerSelection());

      const effects = TestBed.inject(LoginEffects);
      effects.sameCustomerSelection$.subscribe(() => {
        expectNavigatedTo(ROUTE_PATHS.ALL_JOBS);
        done();
      });
    });

    it('should select pending job and navigate to drawings page, if there is a pending job to select', (done) => {
      livecountJobsFacade.pendingJobToSelect.set({ id: 'job-id' } as EstimateWithCustomerId);

      actions$ = of(LicenseActions.sameCustomerSelection());

      const effects = TestBed.inject(LoginEffects);
      effects.sameCustomerSelection$.subscribe(() => {
        expect(livecountJobsFacade.selectPendingJob).toHaveBeenCalled();
        expectNavigatedTo(ROUTE_PATHS.DRAWINGS);
        done();
      });
    });
  });

  describe('navigateToHome$', () => {
    it('should navigate to home page, if there is no pending job to select', (done) => {
      livecountJobsFacade.pendingJobToSelect.set(undefined);

      actions$ = of(OrchestrationActions.navigateToHome());

      const effects = TestBed.inject(LoginEffects);
      effects.navigateToHome$.subscribe(() => {
        expectNavigatedTo(ROUTE_PATHS.ALL_JOBS);
        done();
      });
    });

    it('should select pending job and navigate to drawings page, if there is a pending job to select', (done) => {
      livecountJobsFacade.pendingJobToSelect.set({ id: 'job-id' } as EstimateWithCustomerId);

      actions$ = of({ type: '[Orchestration] Navigate to home' });

      const effects = TestBed.inject(LoginEffects);
      effects.navigateToHome$.subscribe(() => {
        expect(livecountJobsFacade.selectPendingJob).toHaveBeenCalled();
        expectNavigatedTo(ROUTE_PATHS.DRAWINGS);
        done();
      });
    });
  });

  it(`should navigate to "${ROUTE_PATHS.INVALID_LICENSE}" route on [Customer] No Customer Available`, (done) => {
    actions$ = of({ type: '[Customer] No Customer Available' });

    const effects = TestBed.inject(LoginEffects);
    effects.noCustomers$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.INVALID_LICENSE);
      done();
    });
  });

  it(`should navigate to "${ROUTE_PATHS.REGION}" route on [Orchestration] Navigate to home`, (done) => {
    actions$ = of({ type: '[Orchestration] Navigate to region' });
    const effects = TestBed.inject(LoginEffects);
    effects.navigateToRegion$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.REGION);
      done();
    });
  });

  it('should dispatch GetSession on userHasAcceptedTerms event', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: TermsOfServiceEvents.userHasAcceptedTerms() });

    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch GetSession on acceptedTermsSuccess event', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() });

    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should call loadLicense$ on CustomerActions.CustomerSelected ', () => {
    const customer = { accountId: 'test', licenseType: 1 } as Customer;
    customerFacade.customer$ = of(customer);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer }) });
    const subject = TestBed.inject(LoginEffects);

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it(`should dispatch loadInitialFeatureFlags and "${new RequestLoadUserSettings()}" on "${
    MepAuthenticateActionTypes.SessionAcquired
  } "`, () => {
    actions$ = hot('a', { a: new SessionAcquired() });
    const effects = TestBed.inject(LoginEffects);
    expect(effects.sessionAcquired$).toBeObservable(
      hot('(abcde)', {
        a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
        d: LayersActions.initializeLayersForest(),
        e: LayersActions.initializeLayerTemplatesForest(),
      })
    );
  });

  describe('navigateFromEstimateSelectedToDrawings', () => {
    [
      { LC_3dQuantityTakeoffValue: false, routePath: ROUTE_PATHS.DRAWINGS },
      { LC_3dQuantityTakeoffValue: true, routePath: ROUTE_PATHS.MODELS },
    ].forEach(({ LC_3dQuantityTakeoffValue, routePath }) => {
      it(`should navigate to "${routePath}" route when not has access to LC_3dQuantityTakeoff FF and the selected project is not included in the deleted projects list`, (done) => {
        featureFlagApi.featureFlagData$ = of({ LC_3dQuantityTakeoff: LC_3dQuantityTakeoffValue } as FeatureToggleData);
        projectsApi.deletedProjectsIds$ = of([]);
        estimatesApi.selectedEstimateProjectId$ = of('id1');
        jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(false);

        actions$ = of({
          type: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: '' } as Estimate }).type,
        });

        const effects = TestBed.inject(LoginEffects);

        effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
          expect(router.navigate).toHaveBeenCalledWith([routePath], { state: { waitForResolver: false } });
          done();
        });
      });
    });

    [
      { LC_3dQuantityTakeoffValue: false, routePath: ROUTE_PATHS.DRAWINGS },
      { LC_3dQuantityTakeoffValue: true, routePath: ROUTE_PATHS.MODELS },
    ].forEach(({ LC_3dQuantityTakeoffValue, routePath }) => {
      it(`should navigate to "${routePath}" route when has not access to LC_3dQuantityTakeoff FF and edit job popup is open`, (done) => {
        featureFlagApi.featureFlagData$ = of({ LC_3dQuantityTakeoff: LC_3dQuantityTakeoffValue } as FeatureToggleData);
        projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
        estimatesApi.selectedEstimateProjectId$ = of('id1');
        jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(true);

        actions$ = of({
          type: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: '' } as Estimate }).type,
        });

        const effects = TestBed.inject(LoginEffects);
        2;
        effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
          expect(router.navigate).toHaveBeenCalledWith([routePath], { state: { waitForResolver: false } });
          done();
        });
      });
    });

    it(`should open the project unavailable dialog and redirect to "${ROUTE_PATHS.DRAWINGS}" after dialog was closed`, (done) => {
      featureFlagApi.featureFlagData$ = of({ LC_3dQuantityTakeoff: false } as FeatureToggleData);
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesApi.selectedEstimateProjectId$ = of('id1');
      jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(false);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

      actions$ = of({ type: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: '' } as Estimate }).type });

      const effects = TestBed.inject(LoginEffects);

      effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
        expect(mepDialogService.customDialog).toHaveBeenCalledWith({
          isCloseDisabled: false,
          dialogHeight: 'auto',
          dialogMinHeight: '120px',
          title: 'projects.projectUnavailable.title',
          message: 'projects.projectUnavailable.message',
          primaryButtonText: 'projects.projectUnavailable.okButtonMessage',
          dialogWidth: '475px',
          useInnerHTML: true,
        } as MEPDialogOptions);
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
        done();
      });
    });

    it(`should not open the project unavailable dialog if edit job popup is open`, (done) => {
      featureFlagApi.featureFlagData$ = of({ LC_3dQuantityTakeoff: false } as FeatureToggleData);
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesApi.selectedEstimateProjectId$ = of('id1');
      jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(true);
      jest.spyOn(mepDialogService, 'customDialog');

      actions$ = of({ type: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: '' } as Estimate }).type });

      const effects = TestBed.inject(LoginEffects);

      effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
        expect(mepDialogService.customDialog).not.toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
        done();
      });
    });
  });

  it(`should navigate to "jobs/subjobs" route if selected estimate has subjob on EstimateActions.selectEstimateSuccess"`, (done) => {
    const mockSubJobs = [
      {
        id: 'Sub Job Id',
        name: 'Sub Job Name',
      },
    ];
    const mockEstimate = {
      id: 'Est Id',
      name: 'Est Name',
      subJobs: mockSubJobs,
    } as Estimate;

    estimatesFacade.selectedEstimate$ = of(mockEstimate);

    actions$ = of(EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: 'Est Id' } as Estimate }));
    environment.features.subJobs = true;

    const subject = TestBed.inject(LoginEffects);

    subject.navigateFromEstimateSelectedToSubJobs$.subscribe(() => {
      expectNavigatedTo('jobs/subjobs');
      done();
    });
  });

  it('should dispatch updateApplicationSettingsLoading and navigate to apiError on loadFeatureFlagsFailure', () => {
    const action = FeatureFlagsActions.loadFeatureFlagsFailure;
    actions$ = of(action);

    const effects = TestBed.inject(LoginEffects);
    effects.applicationSettingsError$.subscribe((actionResult) => {
      expect(actionResult).toEqual(updateApplicationSettingsLoading({ isApplicationSettingsPending: false }));
      expect(router.navigate).toHaveBeenCalledWith(['apiError']);
    });
  });

  it('should dispatch updateApplicationSettingsLoading and navigate to apiError on applicationSettingsFailure', () => {
    const action = applicationSettingsFailure;
    actions$ = of(action);

    const effects = TestBed.inject(LoginEffects);
    effects.applicationSettingsError$.subscribe((actionResult) => {
      expect(actionResult).toEqual(updateApplicationSettingsLoading({ isApplicationSettingsPending: false }));
      expect(router.navigate).toHaveBeenCalledWith(['apiError']);
    });
  });

  it('should dispatch getAcceptanceTermsStatus command on LicenseActions.loadLicenseSuccess action with getByTag=true', () => {
    customerFacade.customer$ = of({ accountId: 'test', licenseType: 1, sku: 'sku22' } as Customer);
    const trimbleLicense: TrimbleLicense = {
      id: 'id-license',
      accountName: 'account-name',
      features: [],
      accountId: 'account-id',
      uuid: 'uuid',
      expires: new Date(),
      productSku: '',
    };

    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });

    const effects = TestBed.inject(LoginEffects);

    expect(effects.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku22', true) })
    );
  });

  function expectNavigatedTo(path: string) {
    expect(router.navigate).toHaveBeenCalledWith([path]);
  }
});
