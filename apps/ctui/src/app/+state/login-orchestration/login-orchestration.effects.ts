import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MepAuthenticateActionTypes, GetSession, SetToken, TokenRefreshSuccess } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { AssembliesActions } from '@hcworkspace/shared/assemblies/data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/mep-license-v3/data-access';
import { filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade
  ) { }

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['assemblies']))
      ),
    { dispatch: false }
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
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

  selectRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ApplicationSettingsActionTypes.selectRegionForApplicationSettings),
        tap(() => this.router.navigate(['region']))
      ),
    { dispatch: false }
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
          AssembliesActions.createFolderStructure()
        ])
      )
  );

  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createFolderStructureSuccess),
        tap(() => this.router.navigate(['assemblies']))
      ),
    { dispatch: false }
  );

  dispatchGainSight$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        switchMap((action) => [
          LoginOrchestrationActions.sendGainsightInfo(),
        ]),
      )
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => LicenseActions.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }))
    )
  );


  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
    )
  );

  configureAssetManager$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.SetToken,
        MepAuthenticateActionTypes.TokenRefreshSuccess
      ),
      map((action: SetToken | TokenRefreshSuccess) => action instanceof TokenRefreshSuccess ? action.payload.refreshedToken : action.payload),
      filter((sessionToken) => sessionToken && !!sessionToken.idToken),
      map(sessionToken => AssembliesActions.setAssetManager({ accessToken: sessionToken.accessToken, idToken: sessionToken.idToken }))
    )
  );
}
