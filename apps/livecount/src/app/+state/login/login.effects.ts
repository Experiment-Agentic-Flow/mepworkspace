import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  applicationSettingsFailure,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import * as OrchestrationActions from '../orchestration.actions';
import { ROUTE_PATHS } from './../../app.constants';

@Injectable()
export class LoginEffects {
  private environmentFeatures = environment.features;
  private allJobsPageFlag = toSignal(
    this.featureFlagsApi.featureFlagData$.pipe(map((featureFlags) => featureFlags.LC_AllJobsPage))
  );
  private isStandaloneBrowserApp = toSignal(this.authenticateApi.hasIdToken$);

  constructor(
    private actions$: Actions,
    private authenticateApi: AuthenticateApi,
    private customerFacade: CustomerFacade,
    private estimatesApi: EstimatesApi,
    private estimatesFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private livecountJobsFacade: LivecountJobsFacade,
    private mepDialogService: MepDialogService,
    private projectsApi: ProjectsApi,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsFailure, applicationSettingsFailure),
      switchMap(() => [updateApplicationSettingsLoading({ isApplicationSettingsPending: false })]),
      tap(() => this.router.navigate([ROUTE_PATHS.API_ERROR]))
    )
  );

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.navigateToJobs())
      ),
    { dispatch: false }
  );

  noCustomers$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => this.router.navigate([ROUTE_PATHS.INVALID_LICENSE]))
      ),
    { dispatch: false }
  );

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return TermsActions.getAcceptanceTermsStatus(customer.sku, true);
      })
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType });
      })
    )
  );

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      map(() => new GetSession())
    )
  );

  sessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      mergeMap(() => [
        FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }),
        new RequestLoadUserSettings(),
        loadScales(),
        LayersActions.initializeLayersForest(),
        LayersActions.initializeLayerTemplatesForest(),
        loadCompanyStyles(),
      ])
    )
  );

  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.navigateToHome),
        tap(() =>
          this.allJobsPageFlag() && this.isStandaloneBrowserApp() ? this.navigateToAllJobs() : this.navigateToJobs()
        )
      ),
    { dispatch: false }
  );

  navigateToRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.navigateToRegion),
        tap(() => this.navigateToRegion())
      ),
    { dispatch: false }
  );

  navigateFromEstimateSelectedToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.selectEstimateSuccess),
        withLatestFrom(
          this.featureFlagsApi.featureFlagData$.pipe(map((featureFlags) => featureFlags.LC_3dQuantityTakeoff)),
          this.projectsApi.deletedProjectsIds$,
          this.estimatesApi.selectedEstimateProjectId$
        ),
        tap(([action, model3DAccessFF, deletedProjectsIds, selectedEstimateProjectId]) => {
          this.showProjectUnavailableDialog(deletedProjectsIds, selectedEstimateProjectId, model3DAccessFF);
        })
      ),
    { dispatch: false }
  );

  navigateFromEstimateSelectedToSubJobs$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.selectEstimateSuccess),
        withLatestFrom(this.estimatesFacade.selectedEstimate$.pipe(map((estimate) => estimate?.subJobs?.length))),
        filter(([selectEstimate, hasSubJobs]) => !!hasSubJobs && this.environmentFeatures.subJobs),
        tap(() => {
          this.router.navigate(['jobs/subjobs']);
        })
      ),
    { dispatch: false }
  );

  private showProjectUnavailableDialog(
    deletedProjectsIds: string[],
    selectedEstimateProjectId: string,
    model3DAccessFF: boolean
  ) {
    const isOnEditJob = this.livecountJobsFacade.isOnEditJob;
    const isProjectDeleted = deletedProjectsIds.includes(selectedEstimateProjectId);
    if (!isOnEditJob() && isProjectDeleted) {
      this.openProjectUnavailableDialog()
        .afterClosed$.pipe(take(1))
        .subscribe(() => {
          this.navigateToModelsOrDrawings(model3DAccessFF);
        });
    } else {
      this.navigateToModelsOrDrawings(model3DAccessFF);
    }
  }

  private openProjectUnavailableDialog() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('projects.projectUnavailable.title'),
      message: this.translocoService.translate('projects.projectUnavailable.message'),
      primaryButtonText: this.translocoService.translate('projects.projectUnavailable.okButtonMessage'),
      dialogWidth: '475px',
      useInnerHTML: true,
    });

    const projectUnavailableDialog = this.mepDialogService.customDialog(dialogOptions);
    return projectUnavailableDialog;
  }

  private navigateToModelsOrDrawings(model3DAccessFF: boolean) {
    const routePath = model3DAccessFF ? ROUTE_PATHS.MODELS : ROUTE_PATHS.DRAWINGS;
    this.router.navigate([routePath], { state: { waitForResolver: false } });
  }

  private navigateToJobs() {
    this.router.navigate([ROUTE_PATHS.JOBS]);
  }

  private navigateToAllJobs() {
    this.router.navigate([ROUTE_PATHS.ALL_JOBS]);
  }

  private navigateToRegion() {
    this.router.navigate([ROUTE_PATHS.REGION]);
  }
}
