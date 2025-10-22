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

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private licenseFacade: LicenseFacade,
    private livecountJobsFacade: LivecountJobsFacade,
    private router: Router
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
          groups: [action.applicationSettings.region, license?.accountId],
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

  createProjectFromJobCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountJobsActions.manageJobWithNewProject, LivecountJobsActions.updateJobWithNewProject),
      map((action) => {
        return LivecountProjectsActions.createProjectFromJobCreation(action.pendingJob.name);
      })
    )
  );

  createJobWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountProjectsActions.createProjectFromJobCreationSuccess),
      withLatestFrom(this.livecountJobsFacade.pendingJob$, this.livecountJobsFacade.pendingJobOperation$),
      filter(([_, pendingJob, operation]) => !!pendingJob && operation === PendingJobOperation.Create),
      mergeMap(([action, pendingJob, _operation]) => {
        const newPendingJob = { ...pendingJob };
        newPendingJob.projectId = action.payload.id;
        return [
          ProjectsActions.selectProject(action.payload.id),
          EstimateActions.createEstimate({ estimate: newPendingJob }),
        ];
      })
    )
  );

  updateJobWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountProjectsActions.createProjectFromJobCreationSuccess),
      withLatestFrom(this.livecountJobsFacade.pendingJob$, this.livecountJobsFacade.pendingJobOperation$),
      filter(([_, pendingJob, operation]) => !!pendingJob && operation === PendingJobOperation.Update),
      mergeMap(([action, pendingJob, _operation]) => {
        const updatedJob = { ...pendingJob };
        updatedJob.projectId = action.payload.id;
        return [
          ProjectsActions.selectProject(action.payload.id),
          EstimateActions.updateSelectedEstimate({ estimate: updatedJob }),
        ];
      })
    )
  );

  clearPendingJobOnUpdateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.updateSelectedEstimateSuccess, EstimateActions.createEstimateSuccess),
      map(() => LivecountJobsActions.clearPendingJob())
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
      mergeMap(([_, { model3DAccess }]) => {
        const routePath = model3DAccess ? ROUTE_PATHS.MODELS : ROUTE_PATHS.DRAWINGS;
        this.router.navigate([routePath], { state: { waitForResolver: false } });
        return [LayersActions.initializeEstimateTree(), AnnotationsActions.updateCurrentAdderOrElevationValue(null)];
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
