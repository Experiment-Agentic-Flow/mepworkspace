import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap } from 'rxjs/operators';

// The following effect's were removed for the time being: sameCustomerSelection$, selectRegion$, customerSelection$, loadLicense$, getAcceptanceTermsStatus$
// If those are needed to be brought back, those effect's can be copied from SXUI's login-orchestration as they are will be the same.
@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router
  ) {}

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      map(() => LicenseActions.loadInitialFeatureFlags())
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
      map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
    )
  );

  fetchFlagsByRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        mergeMap((action) => [
          LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
          ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        ]),

        tap(() => this.router.navigate(['jobManagement']))
      ),
    { dispatch: false }
  );

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
        ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
      ),
      switchMap((action) => [LoginOrchestrationActions.sendGainsightInfo()])
    )
  );
}
