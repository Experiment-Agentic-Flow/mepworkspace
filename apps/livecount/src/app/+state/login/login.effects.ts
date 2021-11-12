import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LogoutSuccess, MepAuthenticateActionTypes, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';

// TODO: these libraries shared with hcui are not in a shared scope
import {
  CheckoutLicense,
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
  CustomerFacade,
  CustomerSelected,
  LicenseActionTypes,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
} from '@hcworkspace/shared/mep-license/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { RouterNavigationAction, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { DrawingsFacade, SelectDrawing } from '@hcworkspace/shared/drawings/data-access';
import { RequestSymbolPoints, RequestSelectedSymbolPointIDs } from '@hcworkspace/shared/symbol-points/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';

@Injectable()
export class LoginEffects {
  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService,
    private drawingFacade: DrawingsFacade,
    private customerFacade: CustomerFacade,
    private toastService: ToastService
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
    mergeMap(() => [new ClearCustomerState(), new ClearLicenseState()])
  ));

  
  customerSelection$ = createEffect(() => this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action: NewCustomerSelection) => new CustomerSelected(action.payload))
  ));

  
  clearCustomerState$ = createEffect(() => this.actions$.pipe(
    ofType(CustomerActionTypes.ClearCustomerState),
    tap(() => this.router.navigate([ROUTE_PATHS.CUSTOMERS]))
  ), { dispatch: false });

  
  sameCustomerSelection$ = createEffect(() => this.actions$.pipe(
    ofType(LicenseActionTypes.SameCustomerSelection),
    tap(() => this.navigateToEstimates())
  ), { dispatch: false });

  
  checkoutLicense$ = createEffect(() => this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
    withLatestFrom(this.customerFacade.sku$),
    map(([_, sku]) => new CheckoutLicense(sku))
  ));

  
  fetchFlags$ = createEffect(() => this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseCheckedOut),
    mergeMap(() => [
      new RequestInitialFeatureFlags(),
      new RequestSymbolPoints(),
      new RequestSelectedSymbolPointIDs(),
      new RequestLoadUserSettings(),
      loadScales()]
    )
  ));

  
  navigateToEstimates$ = createEffect(() => this.actions$.pipe(
    ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
    tap(() => this.navigateToEstimates())
  ), { dispatch: false });

  
  navigateFromEstimateSelectedToDrawings$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.selectEstimate),
    tap(() => {
      this.router.navigate([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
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

  private navigateToEstimates() {
    this.router.navigate([ROUTE_PATHS.ESTIMATES]);
    this.toastService.info('Welcome to LiveCount!');
  }
}
