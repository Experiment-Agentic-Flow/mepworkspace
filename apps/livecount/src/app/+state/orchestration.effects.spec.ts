import { inject, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import {
  LivecountJobsActions,
  LivecountJobsFacade,
  PendingJobOperation,
} from '@hcworkspace/livecount/jobs/data-access';
import { LivecountProjectsActions } from '@hcworkspace/livecount/projects/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import {
  clearApplicationSettings,
  loadApplicationSettings,
  loadApplicationSettingsSuccess,
  saveApplicationSettingsSuccess,
  selectRegionForApplicationSettings,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  refreshDrawings,
  updateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationEffects } from './orchestration.effects';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;
  let estimatesFacade: EstimatesFacade;
  let licenseFacade: LicenseFacade;
  let livecountJobsFacade: LivecountJobsFacade;
  let featureFlagApi: FeatureFlagsApi;
  let router: Router;

  beforeEach(() => {
    actions$ = undefined;

    estimatesFacade = MockService(EstimatesFacade);

    licenseFacade = MockService(LicenseFacade, {
      license$: of(undefined),
    });
    livecountJobsFacade = MockService(LivecountJobsFacade, {
      pendingJob$: EMPTY,
      pendingJobOperation$: EMPTY,
    });

    featureFlagApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });

    router = MockService(Router, {
      navigate: jest.fn(),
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
        OrchestrationEffects,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagApi },
        { provide: Router, useValue: router },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('loadSettings$', () => {
    it('should dispatch LoadCompanySettings action on loadInitialFeatureFlagsSuccess', () => {
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSettings$).toBeObservable(hot('a', { a: loadApplicationSettings() }));
    });
  });

  describe('clearCompanySettings$', () => {
    it('should dispatch ClearCompanySettings on loadLicenseSuccess action', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess });
      expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: clearApplicationSettings() }));
    });
  });

  describe('companySettingsLoadedOrSaved$', () => {
    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsLoaded action', () => {
      licenseFacade.license$ = of({ accountId: 'test-customer-id' } as TrimbleLicense);

      const region = 'UK';
      actions$ = hot('a', {
        a: loadApplicationSettingsSuccess({ applicationSettings: { region } as ApplicationSettings }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({
            groups: [region, 'test-customer-id'],
            applicationSpecificFeatureFlags: null,
          }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });

    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
      const subject = TestBed.inject(OrchestrationEffects);

      const region = 'UK';
      actions$ = hot('a', {
        a: saveApplicationSettingsSuccess({ applicationSettings: { region } as CompanySettings }),
      });

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({
            groups: [region, undefined],
            applicationSpecificFeatureFlags: null,
          }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });
  });

  describe('selectRegion$', () => {
    it('should dispatch navigateToRegion action on SelectRegionForCompanySettings', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      const settings: ApplicationSettings = {} as ApplicationSettings;
      actions$ = hot('a', { a: selectRegionForApplicationSettings({ applicationSettings: settings }) });
      expect(subject.selectRegion$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToRegion() }));
    });
  });

  describe('updateCompanySettingsLoading$', () => {
    it('should dispatch UpdateCompanySettingsLoading action on navigateToHome', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: OrchestrationActions.navigateToHome });
      expect(subject.updateCompanySettingsLoading$).toBeObservable(
        hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  describe('loadFeatureFlagsByGroupSuccess', () => {
    it('should dispatch loginAndCustomerSetupDone action on loadFeatureFlagsByGroupSuccess', () => {
      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadFeatureFlagsByGroupSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.loginAndCustomerSetupDone() })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  describe('selectEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} and ${AnnotationsActions.updateCurrentAdderOrElevationValue} actions on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', {
        a: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }),
      });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectEstimate$).toBeObservable(
        cold('(ab)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        })
      );
    });
  });

  describe('updateCustomerForDrawingsOfEstimateSuccess$', () => {
    it('should refresh drawings if at least one drawing was updated for the selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(
        hot('a', { a: refreshDrawings({ estimateId: 'test-estimateId' }) })
      );
    });

    it('should not refresh drawings if no drawings were updated', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 0 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if no estimate is selected', () => {
      estimatesFacade.selectedEstimate$ = of(null);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if selected estimate is different', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'NOT-test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });
  });

  describe('createProjectFromJobCreation$', () => {
    it('should dispatch a createProjectFromJobCreation action when manageJobWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: LivecountJobsActions.manageJobWithNewProject({
          pendingJob: <any>{ name: 'test' },
          operation: PendingJobOperation.Create,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectFromJobCreation$).toBeObservable(
        hot('a', {
          a: LivecountProjectsActions.createProjectFromJobCreation('test'),
        })
      );
    });

    it('should dispatch a createProjectFromJobCreation action when updateJobWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: LivecountJobsActions.updateJobWithNewProject({
          pendingJob: <any>{ name: 'test' },
          operation: PendingJobOperation.Update,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectFromJobCreation$).toBeObservable(
        hot('a', {
          a: LivecountProjectsActions.createProjectFromJobCreation('test'),
        })
      );
    });
  });

  describe('createJobWhenNewProjectWasCreated$', () => {
    it('should dispatch actions to selectProject and createEstimate when createJobWhenNewProjectWasCreated is dispatched', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.pendingJob$ = of(<any>{ projectId: 'test' });
      livecountJobsFacade.pendingJobOperation$ = of(PendingJobOperation.Create);

      actions$ = hot('a', {
        a: LivecountProjectsActions.createProjectFromJobCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createJobWhenNewProjectWasCreated$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('updateJobWhenNewProjectWasCreated$', () => {
    it('should dispatch actions to selectProject and updateSelectedEstimate when updateJobWhenNewProjectWasCreated is dispatched', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.pendingJob$ = of(<any>{ projectId: 'test' });
      livecountJobsFacade.pendingJobOperation$ = of(PendingJobOperation.Update);

      actions$ = hot('a', {
        a: LivecountProjectsActions.createProjectFromJobCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateJobWhenNewProjectWasCreated$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.updateSelectedEstimate({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('clearPendingJobOnUpdateSuccess$', () => {
    it('should dispatch clearPendingJob action on updateSelectedEstimateSuccess', () => {
      actions$ = hot('a', {
        a: EstimateActions.updateSelectedEstimateSuccess({ estimate: { id: 'some-id' } as Estimate, showSuccessToast: true}),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.clearPendingJobOnUpdateSuccess$).toBeObservable(
        hot('a', {
          a: LivecountJobsActions.clearPendingJob(),
        })
      );
    });

    it('should dispatch clearPendingJob action on createEstimateSuccess', () => {
      actions$ = hot('a', {
        a: EstimateActions.createEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.clearPendingJobOnUpdateSuccess$).toBeObservable(
        hot('a', {
          a: LivecountJobsActions.clearPendingJob(),
        })
      );
    });
  });

  describe('openJobOnCreateSuccess$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} and ${AnnotationsActions.updateCurrentAdderOrElevationValue} actions on ${EstimateActions.createEstimateSuccess}`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: true });
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.openJobOnCreateSuccess$).toBeObservable(
        cold('(ab)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        })
      );
    });

    it(`should navigate to "${ROUTE_PATHS.MODELS}" route when has access to LC_3dQuantityTakeoff FF and on "${
      EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type
    }"`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: true });

      actions$ = of({ type: EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.openJobOnCreateSuccess$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.MODELS], { state: { waitForResolver: false } });
      });
    });

    it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route when not has access to LC_3dQuantityTakeoff FF and on "${
      EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type
    }"`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: false });

      actions$ = of({ type: EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.openJobOnCreateSuccess$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      });
    });
  });

  describe('api errors', () => {
    it('should redirect to api error on estimates api error', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const apiError = EstimateActions.apiErrorEstimates({ error: 'estimate-id' });
      actions$ = hot('-a-', { a: apiError });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => {
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.API_ERROR]);
      });
    });
  });
});
