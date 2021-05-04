import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';

// TODO: these libraries shared with hcui are not in a shared scope
import {
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
  CustomerSelected,
  LicenseActionTypes,
  NewCustomerSelection,
} from '@hcworkspace/hcui/mep-license/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';

@Injectable()
export class LoginEffects {
  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) { }

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
    tap(([_, sessionToken]) => {
      this.window$.location.href = this.mepCredentialService.logoutUrl + '&id_token_hint=' + sessionToken?.idToken;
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

  @Effect({ dispatch: false })
  customerClaimAdded$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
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
  }
}
