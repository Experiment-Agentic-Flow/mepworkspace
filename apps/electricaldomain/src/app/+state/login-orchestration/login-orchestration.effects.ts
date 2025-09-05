import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, Router, RouterModule } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { accessTokenConstant } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { AuthorizationClaims, MepAuthenticateActionTypes, MepAuthenticateFacade, TokenParserService } from '../../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import { GainsightUser, GainsightAccount } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import * as OrchestrationActions from '../orchestration.actions';
import { getBrowserCultureLang, getBrowserLang } from '@jsverse/transloco';

@Injectable()
export class LoginOrchestrationEffects {
  public window = window
  constructor(private readonly actions$: Actions,
    private readonly router: Router,
    private readonly tokenParserService: TokenParserService,
    private readonly authenticateFacade: MepAuthenticateFacade,
    private readonly activatedRoute: ActivatedRoute,
    private readonly aptrinsicService: AptrinsicService
  ) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      withLatestFrom(
        this.authenticateFacade.sessionToken$,
      ),
      map(([_, sessionToken]) => {
        let accessToken = '';
        localStorage.setItem(accessTokenConstant, sessionToken.accessToken);
        console.log("Navigating to: ", this.window.location.href);
        console.log("Activate query param: ", this.activatedRoute.snapshot.queryParams['returnUrl'])
        let returnUrl = localStorage.getItem('returnUrl');
        localStorage.removeItem('returnUrl');
        this.router.navigateByUrl(returnUrl);
        return OrchestrationActions.sendGainsightInfo();
      }
      )
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        // ofType(MepAuthenticateActionTypes.AuthenticatedLogin),
        ofType(OrchestrationActions.sendGainsightInfo),
        withLatestFrom(this.authenticateFacade.sessionToken$),
        map(([_, sessionToken]) => {
          let userFields = new GainsightUser();
          let accountDetails = new GainsightAccount();
          let userDetails : AuthorizationClaims;
          try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
            userFields.id = sessionToken.uuid;
            userFields.email = sessionToken.email;
            userFields.lastName = userDetails.family_name;
            userFields.firstName = userDetails.given_name;
            userFields.isElectricalUser = true;
            userFields.isMechanicalUser = false;
            userFields.BrowserLanguage = getBrowserCultureLang();
            accountDetails.name = `${userDetails.given_name} ${userDetails.family_name}`;
          } catch {
            userDetails = {
              given_name: 'unknown',
              family_name: 'unknown',
            };
            accountDetails = { 
              id : 'unknown',
              name: 'unknown',
              Program: 'unknown'
            }
          }
          this.aptrinsicService.aptrinsicIdentify(userFields, accountDetails);
        })
      ),
    { dispatch: false }
  );
}