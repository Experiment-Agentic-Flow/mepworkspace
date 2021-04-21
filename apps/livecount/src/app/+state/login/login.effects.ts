import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepCredentialService
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

// TODO: these libraries shared with hcui are not in a shared scope
import { CustomerSelected, LicenseActionTypes, NewCustomerSelection } from '@hcworkspace/hcui/mep-license/data-access';
import { CUSTOMERS_PATH, ESTIMATES_PATH } from '../../app-routing.module';

@Injectable()
export class LoginEffects {
  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService
  ) {
  }

  @Effect({ dispatch: false })
  redirectToHomePage$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LoginIsValid, MepAuthenticateActionTypes.SetToken),
    tap(() => {
      this.router.navigate([CUSTOMERS_PATH]);
    })
  );

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    tap(() => {
      this.window$.location.href = this.mepCredentialService.logoutUrl;
    })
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

  private navigateToEstimates() {
    this.router.navigate([ESTIMATES_PATH]);
  }
}
