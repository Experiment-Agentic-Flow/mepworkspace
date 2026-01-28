import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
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
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SchedulesActions from '@hcworkspace/shared/estimating/schedules/data-access';
import {
  refreshDrawings,
  updateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import * as OrchestrationActions from './orchestration.actions';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private licenseFacade: LicenseFacade,
    private livecountJobsFacade: LivecountJobsFacade,
    private router: Router,
    private estimateLastOpenedService: EstimateLastOpenedService
  ) {}

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlagsSuccess),
      map(() => loadApplicationSettings())
    )
  );

  clearCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => clearApplicationSettings())
    )
  );

  selectRegion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(selectRegionForApplicationSettings),
      map(() => OrchestrationActions.navigateToRegion())
    )
  );

  loginAndCustomerSetupDone$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.loginAndCustomerSetupDone),
      map(() => OrchestrationActions.navigateToHome())
    )
  );

  selectEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadAndSelectEstimateSuccess, EstimateActions.selectEstimate),
      mergeMap(() => [
        LayersActions.initializeEstimateTree(),
        AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        SchedulesActions.deleteAllSchedules(),
      ])
    )
  );

  updateCompanySettingsLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.navigateToHome),
      map(() => updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
    )
  );

  companySettingsLoadedOrSaved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadApplicationSettingsSuccess, saveApplicationSettingsSuccess),
      withLatestFrom(this.licenseFacade.license$),
      mergeMap(([action, license]) => [
        LoginOrchestrationActions.sendGainsightInfo(),
        FeatureFlagsActions.loadFeatureFlagsByGroups({
          groups: [action.applicationSettings.region, license?.accountId, license?.productSku],
          applicationSpecificFeatureFlags: null,
        }),
        updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      ])
    )
  );
  loadFeatureFlagsByGroupSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsByGroupSuccess),
      map(() => {
        return OrchestrationActions.loginAndCustomerSetupDone();
      })
    )
  );

  updateCustomerForDrawingsOfEstimateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateCustomerForDrawingsOfEstimateSuccess),
      filter((action) => action.drawingsUpdatedCount > 0),
      withLatestFrom(this.estimatesFacade.selectedEstimate$),
      filter(([action, selectedEstimate]) => selectedEstimate && action.estimateId === selectedEstimate.id),
      map(([_action, selectedEstimate]) => {
        return refreshDrawings({ estimateId: selectedEstimate.id });
      })
    )
  );

  createProjectForJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountJobsActions.manageJobWithNewProject, LivecountJobsActions.updateJobWithNewProject),
      map((action) => {
        return LivecountProjectsActions.createProjectForJob(action.pendingJobToSave.name);
      })
    )
  );

  handleJobAfterProjectCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountProjectsActions.createProjectForJobSuccess),
      withLatestFrom(
        this.livecountJobsFacade.pendingJobToSave$,
        this.livecountJobsFacade.pendingJobOperation$
      ),
      filter(
        ([_, pendingJobToSave, operation]) =>
          !!pendingJobToSave &&
          (operation === PendingJobOperation.Create || operation === PendingJobOperation.Update)
      ),
      mergeMap(([action, pendingJobToSave, operation]) => {
        const updatedJob = { ...pendingJobToSave, projectId: action.payload.id };

        const jobAction =
          operation === PendingJobOperation.Create
            ? EstimateActions.createEstimate({ estimate: updatedJob })
            : EstimateActions.updateSelectedEstimate({ estimate: updatedJob });

        return [ProjectsActions.selectProject(action.payload.id), jobAction];
      })
    )
  );

  clearPendingJobAfterJobSaved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.updateSelectedEstimateSuccess, EstimateActions.createEstimateSuccess),
      map(() => LivecountJobsActions.clearPendingJobToSave())
    )
  );

  openJobOnCreateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.createEstimateSuccess),
      withLatestFrom(
        this.featureFlagsApi.featureFlagData$.pipe(
          map((featureFlags) => ({
            model3DAccess: featureFlags.LC_3dQuantityTakeoff,
          }))
        )
      ),
      mergeMap(([estimateAction, { model3DAccess }]) => {
        // Update the last opened timestamp for newly created estimates
        this.estimateLastOpenedService.updateEstimateLastOpened(estimateAction.estimate.id);
        const routePath = model3DAccess ? ROUTE_PATHS.MODELS : ROUTE_PATHS.DRAWINGS;
        this.router.navigate([routePath], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(), 
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          SchedulesActions.deleteAllSchedules(),
        ];
      })
    )
  );

  apiError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.apiErrorEstimates),
        tap(() => this.router.navigate([ROUTE_PATHS.API_ERROR]))
      ),
    { dispatch: false }
  );
}
