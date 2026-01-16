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
import * as SchedulesActions from '@hcworkspace/shared/estimating/schedules/data-access';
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
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';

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
      pendingJobToSave$: EMPTY,
      pendingJobOperation$: EMPTY,
    });

    featureFlagApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });

    router = MockService(Router, {
      navigate: jest.fn(),
    });

    const estimateLastOpenedServiceStub = MockService(EstimateLastOpenedService, {
      updateEstimateLastOpened: jest.fn(),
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
        { provide: EstimateLastOpenedService, useFactory: () => estimateLastOpenedServiceStub },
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
      licenseFacade.license$ = of({ accountId: 'test-customer-id', productSku: 'test-product-sku' } as TrimbleLicense);

      const region = 'UK';
      actions$ = hot('a', {
        a: loadApplicationSettingsSuccess({ applicationSettings: { region } as ApplicationSettings }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({
            groups: [region, 'test-customer-id', 'test-product-sku'],
            applicationSpecificFeatureFlags: null,
          }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });

    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
        licenseFacade.license$ = of({  productSku: 'test-product-sku' } as TrimbleLicense);
      const subject = TestBed.inject(OrchestrationEffects);

      const region = 'UK';
      actions$ = hot('a', {
        a: saveApplicationSettingsSuccess({ applicationSettings: { region } as CompanySettings }),
      });

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({
            groups: [region, undefined, 'test-product-sku'],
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
    it(`should dispatch ${LayersActions.initializeEstimateTree} 
      and ${AnnotationsActions.updateCurrentAdderOrElevationValue} 
      and ${SchedulesActions.deleteAllSchedules}
      actions on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', {
        a: EstimateActions.loadAndSelectEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }),
      });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectEstimate$).toBeObservable(
        cold('(abc)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          c: SchedulesActions.deleteAllSchedules(),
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

  describe('createProjectForJob$', () => {
    it('should dispatch a createProjectForJob action when manageJobWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: LivecountJobsActions.manageJobWithNewProject({
          pendingJobToSave: <Estimate>{ name: 'test' },
          operation: PendingJobOperation.Create,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectForJob$).toBeObservable(
        hot('a', {
          a: LivecountProjectsActions.createProjectForJob('test'),
        })
      );
    });

    it('should dispatch a createProjectForJob action when updateJobWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: LivecountJobsActions.updateJobWithNewProject({
          pendingJobToSave: <Estimate>{ name: 'test' },
          operation: PendingJobOperation.Update,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectForJob$).toBeObservable(
        hot('a', {
          a: LivecountProjectsActions.createProjectForJob('test'),
        })
      );
    });
  });

  describe('handleJobAfterProjectCreation$', () => {
    it('should dispatch actions to selectProject and createEstimate when createProjectForJobSuccess is dispatched with Create operation', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.pendingJobToSave$ = of(<Estimate>{ projectId: 'test' });
      livecountJobsFacade.pendingJobOperation$ = of(PendingJobOperation.Create);

      actions$ = hot('a', {
        a: LivecountProjectsActions.createProjectForJobSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.handleJobAfterProjectCreation$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <Estimate>{ projectId: 'test' } }),
        })
      );
    });

    it('should dispatch actions to selectProject and updateSelectedEstimate when createProjectForJobSuccess is dispatched with Update operation', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.pendingJobToSave$ = of(<Estimate>{ projectId: 'test' });
      livecountJobsFacade.pendingJobOperation$ = of(PendingJobOperation.Update);

      actions$ = hot('a', {
        a: LivecountProjectsActions.createProjectForJobSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.handleJobAfterProjectCreation$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.updateSelectedEstimate({ estimate: <Estimate>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('clearPendingJobAfterJobSaved$', () => {
    it('should dispatch clearPendingJobToSave action on updateSelectedEstimateSuccess', () => {
      actions$ = hot('a', {
        a: EstimateActions.updateSelectedEstimateSuccess({
          estimate: { id: 'some-id' } as Estimate,
          showSuccessToast: true,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.clearPendingJobAfterJobSaved$).toBeObservable(
        hot('a', {
          a: LivecountJobsActions.clearPendingJobToSave(),
        })
      );
    });

    it('should dispatch clearPendingJobToSave action on createEstimateSuccess', () => {
      actions$ = hot('a', {
        a: EstimateActions.createEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.clearPendingJobAfterJobSaved$).toBeObservable(
        hot('a', {
          a: LivecountJobsActions.clearPendingJobToSave(),
        })
      );
    });
  });

  describe('openJobOnCreateSuccess$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} 
      and ${AnnotationsActions.updateCurrentAdderOrElevationValue} 
      and ${SchedulesActions.deleteAllSchedules}
      actions on ${EstimateActions.createEstimateSuccess} 
      and 
      and update the last opened estimate`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: true });
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }) });
      const estimateLastOpenedService = TestBed.inject(EstimateLastOpenedService);

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.openJobOnCreateSuccess$).toBeObservable(
        cold('(abc)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          c: SchedulesActions.deleteAllSchedules(),
        })
      );

      subject.openJobOnCreateSuccess$.subscribe(() => {
        expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith('some-id');
      });
    });

    it(`should navigate to "${ROUTE_PATHS.MODELS}" route when has access to LC_3dQuantityTakeoff FF and on "${
      EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type
    }"`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: true });

      actions$ = of({ type: EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type });
      const estimateLastOpenedService = TestBed.inject(EstimateLastOpenedService);

      const subject = TestBed.inject(OrchestrationEffects);

      subject.openJobOnCreateSuccess$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.MODELS], { state: { waitForResolver: false } });
        expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith('some-id');
      });
    });

    it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route when not has access to LC_3dQuantityTakeoff FF and on "${
      EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type
    }"`, () => {
      featureFlagApi.featureFlagData$ = of(<FeatureToggleData>{ LC_3dQuantityTakeoff: false });

      actions$ = of({ type: EstimateActions.createEstimateSuccess({ estimate: { id: '' } as Estimate }).type });
      const estimateLastOpenedService = TestBed.inject(EstimateLastOpenedService);
      const subject = TestBed.inject(OrchestrationEffects);

      subject.openJobOnCreateSuccess$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
        expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith('some-id');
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
