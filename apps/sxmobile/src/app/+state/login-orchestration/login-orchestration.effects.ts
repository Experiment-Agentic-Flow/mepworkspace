/* istanbul ignore file */
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { of } from 'rxjs';
import * as OrchestrationActions from '../orchestration.actions';
import { LicenseApiService } from '../../module-services/license-api.service';
import { SyncTSOAccountPayload } from '../orchestration.model';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade,
    private licenseApiService: LicenseApiService,
    private readonly authenticateFacade: MepAuthenticateFacade
  ) {}

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsFailure, ApplicationSettingsActionTypes.applicationSettingsFailure),
      switchMap(() =>
        of(ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
      ),
      tap(() => this.router.navigate(['projects']))
    )
  );

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => {
          this.router.navigate(['projects']);
        })
      ),
    { dispatch: false }
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) =>
        LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType })
      )
    )
  );

  invalidEMSLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.NoCustomerAvailable),
      map(() => {
        return OrchestrationActions.loadTSOLicense();
      })
    )
  );

  checkTSOLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.loadTSOLicense),
      withLatestFrom(this.authenticateFacade.sessionToken$),
      switchMap(([_, sessionToken]) => {
        return this.licenseApiService.getAccountInTSO(sessionToken.jwt).pipe(
          map((response) => {
            if (response.status === 204) {
              return OrchestrationActions.loadTSOLicenceFailure();
            }

            return response?.body?.account.userHasTsoEntitlements
              ? OrchestrationActions.loadTSOLicenseSuccess()
              : OrchestrationActions.loadTSOLicenceFailure();
          }),
          catchError((error) => {
            return of(OrchestrationActions.loadTSOLicenceFailure());
          })
        );
      })
    )
  );

  syncTSOLicenceOnEmsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => OrchestrationActions.syncAccountInTSO())
    )
  );

  syncAccountInTSO$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.syncAccountInTSO),
      withLatestFrom(this.customerFacade.customer$, this.authenticateFacade.sessionToken$),
      switchMap(([_, customer, sessionToken]) => {
        const payload: SyncTSOAccountPayload = {
          emsCoreFeatures: ['FEA_MEP_TS_CONT_PLMB_US', 'FEA_MEP_TS_CONT_ELEC_US'],
          accountId: Number(customer.accountId),
          accountName: customer.accountName,
        };
        return this.licenseApiService.syncAccountInTSO(payload, sessionToken.jwt).pipe(
          map((response) => {
            if (response.status === 204) {
              return OrchestrationActions.syncAccountInTSOFailure();
            }

            return response?.success
              ? OrchestrationActions.syncAccountInTSOSuccess()
              : OrchestrationActions.syncAccountInTSOFailure();
          }),
          catchError(() => {
            return of(OrchestrationActions.loadTSOLicenceFailure());
          })
        );
      })
    )
  );

  syncAccountInTSOSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.syncAccountInTSOSuccess),
      map(() => {
        return ApplicationSettingsActionTypes.clearApplicationSettings();
      })
    )
  );

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.loadTSOLicenceFailure, OrchestrationActions.syncAccountInTSOFailure),
        tap(() => {
          this.router.navigate(['invalid-license']);
        })
      ),
    { dispatch: false }
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.loadTSOLicenseSuccess, OrchestrationActions.syncAccountInTSOSuccess),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      map(() => OrchestrationActions.navigateToHome())
    )
  );

  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.navigateToHome),
        tap(() => {
          this.router.navigate(['projects']);
        })
      ),
    { dispatch: false }
  );
}
