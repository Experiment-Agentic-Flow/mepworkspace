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
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { getBrowserCultureLang } from '@jsverse/transloco';
import * as OrchestrationActions from '../orchestration.actions';
import { of } from 'rxjs';
import {
  DownloadFilesActions,
  GuestTermsActions,
  ProductActions,
  FittingIssuesActions,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { HomePageActions } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { ManufacturersActions } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { RequestLicenseActions } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { SearchActions } from '@hcworkspace/vendorweb3d/search/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly router: Router,
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly licenseFacade: LicenseFacade,
    private readonly customerFacade: CustomerFacade,
    private readonly aptrinsicService: AptrinsicService,
    private readonly tokenParserService: TokenParserService
  ) {}

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['homepage']))
      ),
    { dispatch: false }
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SessionAcquired),
        tap(() => this.router.navigate(['homepage']))
      ),
    { dispatch: false }
  );

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess, CustomerActions.NoCustomerAvailable),
      map(() => OrchestrationActions.sendGainsightInfo())
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.mepAuthenticateFacade.sessionToken$,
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

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => this.router.navigate(['request-license']))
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
          DownloadFilesActions.resetState(),
          GuestTermsActions.resetState(),
          ProductActions.resetState(),
          HomePageActions.resetState(),
          ManufacturersActions.resetState(),
          RequestLicenseActions.resetState(),
          SearchActions.resetState(),
          FittingIssuesActions.resetState()
        );
      })
    )
  );
}
