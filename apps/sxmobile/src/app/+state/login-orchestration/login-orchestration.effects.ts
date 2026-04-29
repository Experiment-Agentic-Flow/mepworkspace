import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { of } from 'rxjs';
import * as OrchestrationActions from '../orchestration.actions';
import { LicenseApiService } from '../../module-services/license-api.service';
import { SyncTSOAccountPayload } from '../orchestration.model';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileQuickListActions } from '@hcworkspace/sxmobile/shared/data-access';
import * as RequisitionsActions from '../../../../../../libs/sxmobile/requisitions/data-access/src/lib/+state/requisitions.actions';

@Injectable()
export class LoginOrchestrationEffects {
  static readonly tsoSkuEntitlement = 'TSO Entitlement';

  constructor(
    private readonly actions$: Actions,
    private readonly router: Router,
    private readonly customerFacade: CustomerFacade,
    private readonly licenseApiService: LicenseApiService,
    private readonly authenticateFacade: MepAuthenticateFacade,
    private readonly aptrinsicService: AptrinsicService,
    private readonly licenseFacade: LicenseFacade,
    private readonly tokenParserService: TokenParserService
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
      map(([_, customer]) => {
        //because we check both EMS and TSO licenses, we don't want to load the EMS license if the customer has a TSO one
        if (customer?.sku === LoginOrchestrationEffects.tsoSkuEntitlement) {
          return OrchestrationActions.customerFromTSOLicense();
        }

        return LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType });
      })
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
          mergeMap((response) => {
            if (response.status === 204) {
              return [OrchestrationActions.loadTSOLicenceFailure()];
            }

            const account = response?.body?.account;

            const actions = [];
            if (account?.userHasTsoEntitlements) {
              actions.push(
                CustomerActions.CustomerSelected({
                  customer: {
                    accountId: account.accountId,
                    accountName: account.accountName,
                    sku: LoginOrchestrationEffects.tsoSkuEntitlement,
                  } as Customer,
                })
              );
              actions.push(OrchestrationActions.loadTSOLicenseSuccess());
            } else {
              actions.push(OrchestrationActions.loadTSOLicenceFailure());
            }

            return actions;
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

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        LicenseActions.loadLicenseSuccess,
        OrchestrationActions.loadTSOLicenseSuccess,
        OrchestrationActions.loadTSOLicenceFailure
      ),
      map(() => OrchestrationActions.sendGainsightInfo())
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.authenticateFacade.sessionToken$,
          this.licenseFacade.license$,
          this.customerFacade.customer$
        ),
        map(([_, sessionToken, license, customer]) => {
          const userFields = new GainsightUser();
          let userDetails;
          try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
          } catch {
            userDetails = {
              given_name: 'unknown',
              family_name: 'unknown',
            };
          }

          userFields.id = sessionToken.uuid;
          userFields.email = sessionToken.email;
          userFields.lastName = userDetails.family_name;
          userFields.firstName = userDetails.given_name;

          userFields.subscriptionId = license?.productSku;
          userFields.BrowserLanguage = getBrowserCultureLang();

          let accountFields = null;
          if (customer) {
            accountFields = new GainsightAccount();
            accountFields.id = customer.accountId;
            accountFields.name = customer.accountName;
            accountFields.Program = customer.sku;
          }

          this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
        })
      ),
    { dispatch: false }
  );

  loggedOut$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LogoutSuccess),
      switchMap(() => {
        window.localStorage.clear();

        caches.keys().then((keys) => {
          keys.forEach((key) => caches.delete(key));
        });

        return of(
          SxmobileProjectsActions.resetState(),
          SxmobileQuickListActions.resetState(),
          RequisitionsActions.resetState()
        );
      })
    )
  );
}
