import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  applicationSettingsFailure,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { DrawingsFacade, SelectDrawing } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { RouterNavigationAction, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import * as OrchestrationActions from '../orchestration.actions';
import { ROUTE_PATHS } from './../../app.constants';

@Injectable()
export class LoginEffects {
  private environmentFeatures = environment.features;

  constructor(
    private actions$: Actions,
    private router: Router,
    private drawingFacade: DrawingsFacade,
    private customerFacade: CustomerFacade,
    private estimatesFacade: EstimatesFacade
  ) {}

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsFailure, applicationSettingsFailure),
      switchMap(() => [updateApplicationSettingsLoading({ isApplicationSettingsPending: false })]),
      tap(() => this.router.navigate(['apiError']))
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
        LicenseActions.loadInitialFeatureFlags(),
        new RequestLoadUserSettings(),
        loadScales(),
        LayersAction.initializeLayersForest(),
        loadCompanyStyles(),
      ])
    )
  );

  navigateToJobs$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.navigateToHome),
        tap(() => this.navigateToJobs())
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
        ofType(EstimateActions.selectEstimate),
        tap(() => {
          this.router.navigate([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  navigateFromEstimateSelectedToSubJobs$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.selectEstimate),
        withLatestFrom(this.estimatesFacade.selectedEstimate$.pipe(map((estimate) => estimate?.subJobs?.length))),
        filter(([selectEstimate, hasSubJobs]) => !!hasSubJobs && this.environmentFeatures.subJobs),
        tap(() => {
          this.router.navigate(['jobs/subjobs']);
        })
      ),
    { dispatch: false }
  );

  // Select drawing on navigation to graphical-takeoff (avoid the error related to activeDrawing attribute on canvas not set)
  selectDrawingGraphicalTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROUTER_NAVIGATED),
      map((r: RouterNavigationAction) => ({
        url: r.payload.routerState.url,
      })),
      withLatestFrom(this.drawingFacade.selectedDrawing$, this.drawingFacade.allDrawings$),
      filter(([{ url }, selectedDrawing, allDrawings]) => {
        return url.startsWith(`/${ROUTE_PATHS.GRAPHICAL_TAKEOFF}`) && !selectedDrawing && allDrawings?.length > 0;
      }),
      map(([url, selectedDrawing, drawings]) => {
        drawings = drawings.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
        // Put "No Drawing" at top of list
        const ndIndex = drawings.findIndex((drawing) => drawing.order === 1000000);
        if (ndIndex > -1) {
          drawings.unshift(drawings[ndIndex]);
          drawings.splice(ndIndex + 1, 1);
        }
        // Select first in list that's not "No drawing" otherwise choose "No Drawing"
        const selection = drawings[0].order === 1000000 && drawings.length > 1 ? 1 : 0;
        return new SelectDrawing(drawings[selection].id);
      })
    )
  );

  private navigateToJobs() {
    this.router.navigate([ROUTE_PATHS.JOBS]);
  }

  private navigateToRegion() {
    this.router.navigate([ROUTE_PATHS.REGION]);
  }

  private navigateToApiError() {
    this.router.navigate([ROUTE_PATHS.API_ERROR]);
  }
}
