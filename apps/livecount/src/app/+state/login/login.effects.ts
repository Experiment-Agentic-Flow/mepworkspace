import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LogoutSuccess, MepAuthenticateActionTypes, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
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
import { EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';

@Injectable()
export class LoginEffects {
  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService,
    private customerFacade: CustomerFacade,
    private toastService: ToastService
  ) { }

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    tap((action: LogoutSuccess) => {
      this.window$.location.href = this.mepCredentialService.logoutUrl +
        '?id_token_hint=' + action.payload.idToken +
        '&post_logout_redirect_uri=' + this.mepCredentialService.redirectUrl
    })
  );

  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    mergeMap(() => [new ClearCustomerState(), new ClearLicenseState()])
  );

  @Effect({ dispatch: false })
  clearCustomerState$ = this.actions$.pipe(
    ofType(CustomerActionTypes.ClearCustomerState),
    tap(() => this.router.navigate([ROUTE_PATHS.CUSTOMERS]))
  );

  @Effect()
  customerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action: NewCustomerSelection) => new CustomerSelected(action.payload))
  );

  @Effect({ dispatch: false })
  sameCustomerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.SameCustomerSelection),
    tap(() => this.navigateToEstimates())
  );

  @Effect()
  checkoutLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
    withLatestFrom(this.customerFacade.sku$),
    map(([_, sku]) => new CheckoutLicense(sku))    
  );
  
  @Effect()
  fetchFlags$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseCheckedOut),
    map(() => new RequestInitialFeatureFlags())
  ); 

  @Effect({ dispatch: false })
  navigateToEstimates$ = this.actions$.pipe(
    ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
    tap(() => this.navigateToEstimates())
  );

  @Effect({ dispatch: false })
  navigateFromEstimateSelectedToDrawings$ = this.actions$.pipe(
    ofType(EstimatesActionTypes.EstimateSelected),
    tap(() => {
      this.router.navigate([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
    })
  );

  private navigateToEstimates() {
    this.router.navigate([ROUTE_PATHS.ESTIMATES]);
    this.toastService.info('Welcome to LiveCount!');
  }
}
