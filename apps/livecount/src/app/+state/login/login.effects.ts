import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, LogoutSuccess, MepAuthenticateActionTypes, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';

// TODO: these libraries shared with hcui are not in a shared scope
import {
  ClearCustomerState,
  NoCustomerAvailable,
  CustomerFacade,
  CustomerSelected,
  newCustomerSelection,
  loadInitialFeatureFlags,
  clearLicenseState,
  loadLicenseSuccess,
  loadFeatureFlagsFailure,
  sameCustomerSelection,
  loadLicense
} from '@hcworkspace/shared/mep-license-v3/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { RouterNavigationAction, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { DrawingsFacade, SelectDrawing } from '@hcworkspace/shared/drawings/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';
import * as OrchestrationActions from '../orchestration.actions';
import { AppSettingsActionTypes, UpdateCompanySettingsLoading } from '@hcworkspace/application-settings';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import { environment } from '../../../environments/environment';

@Injectable()
export class LoginEffects {
  environmentFeatures = environment.features;

  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService,
    private drawingFacade: DrawingsFacade,
    private customerFacade: CustomerFacade,
    private toastService: ToastService,
    private estimatesFacade: EstimatesFacade,
  ) { }

  loggedOut$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    tap((action: LogoutSuccess) => {
      this.window$.location.href = this.mepCredentialService.logoutUrl +
        '?id_token_hint=' + action.payload.idToken +
        '&post_logout_redirect_uri=' + this.mepCredentialService.redirectUrl
    })
  ), { dispatch: false });


  setToken$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    mergeMap(() => [ClearCustomerState(), clearLicenseState()])
  ));


  customerSelection$ = createEffect(() => this.actions$.pipe(
    ofType(newCustomerSelection),
    map((action) => CustomerSelected({ customer: action.customer }))
  ));


  applicationSettingsError$ = createEffect(() => this.actions$.pipe(
    ofType(loadFeatureFlagsFailure, AppSettingsActionTypes.ApplicationSettingsError),
    switchMap(() => [new UpdateCompanySettingsLoading(false)]),
    tap(() => this.router.navigate(['apiError']))
  ));

  clearCustomerState$ = createEffect(() => this.actions$.pipe(
    ofType(ClearCustomerState),
    tap(() => this.router.navigate([ROUTE_PATHS.CUSTOMERS]))
  ), { dispatch: false });


  sameCustomerSelection$ = createEffect(() => this.actions$.pipe(
    ofType(sameCustomerSelection),
    tap(() => this.navigateToJobs())
  ), { dispatch: false });

  //Note: this actually needed to be navigated to create trial page
  //this should be taken care while we implementing LC SKU
  noCustomers$ = createEffect(() => this.actions$.pipe(
    ofType(NoCustomerAvailable),
    tap(() => this.navigateToApiError())
  ), { dispatch: false });

  customerSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return TermsActions.getAcceptanceTermsStatus(customer.sku, true);
      })
    )
  );

  userHasAcceptedTerms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return loadLicense({ customerId: customer.id, licenseType: customer.licenseType });
      })
    )
  );

  loadLicenseSuccess$ = createEffect(() => this.actions$.pipe(
    ofType(loadLicenseSuccess),
    map(() => new GetSession())
  ));

  sessionAcquired$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SessionAcquired),
    mergeMap(() => [
      loadInitialFeatureFlags(),
      new RequestLoadUserSettings(),
      loadScales()]
    )
  ));

  navigateToJobs$ = createEffect(() => this.actions$.pipe(
    ofType(OrchestrationActions.navigateToHome),
    tap(() => this.navigateToJobs())
  ), { dispatch: false });

  navigateToRegion$ = createEffect(() => this.actions$.pipe(
    ofType(OrchestrationActions.navigateToRegion),
    tap(() => this.navigateToRegion())
  ), { dispatch: false });

  navigateFromEstimateSelectedToDrawings$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.selectEstimate),
    tap(() => {
      this.router.navigate([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
    })
  ), { dispatch: false });

  navigateFromEstimateSelectedToSubJobs$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.selectEstimate),
    withLatestFrom(this.estimatesFacade.selectedEstimate$.pipe(map(estimate => estimate?.subJobs?.length))),
    filter(([selectEstimate, hasSubJobs]) => !!hasSubJobs && this.environmentFeatures.subJobs),
    tap(() => {
        this.router.navigate(['jobs/subjobs']);
    })
  ), { dispatch: false });

  // Select drawing on navigation to graphical-takeoff (avoid the error related to activeDrawing attribute on canvas not set)

  selectDrawingGraphicalTakeoff$ = createEffect(() => this.actions$.pipe(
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
  ));

  private navigateToJobs() {
    this.router.navigate([ROUTE_PATHS.JOBS]);
    this.toastService.info('Welcome to LiveCount!');
  }

  private navigateToRegion() {
    this.router.navigate([ROUTE_PATHS.REGION]);
  }

  private navigateToApiError() {
    this.router.navigate([ROUTE_PATHS.API_ERROR]);
  }
}
