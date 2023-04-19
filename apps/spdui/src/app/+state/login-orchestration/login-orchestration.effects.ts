import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private readonly actions$: Actions,
    private readonly router: Router,
    private readonly tokenParserService: TokenParserService,
    private readonly authenticateFacade: MepAuthenticateFacade,
    private readonly aptrinsicService: AptrinsicService,
  ) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
        this.router.navigate(['']);
      })
    ),
    { dispatch: false }
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        tap((act) => {
          console.log('a', act);
        }),
        ofType(MepAuthenticateActionTypes.AuthenticatedLogin),
        tap((act) => {
          console.log('b', act);
        }),
        withLatestFrom(
          this.authenticateFacade.sessionToken$,
        ),
        map(([_, sessionToken]) => {
          const userFields = new GainsightUser();
          let userDetails;
          try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
          } catch {
            userDetails = {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              given_name: 'unknown',
              // eslint-disable-next-line @typescript-eslint/naming-convention
              family_name: 'unknown',
            };
          }

          userFields.id = sessionToken.uuid;
          userFields.email = sessionToken.email;
          userFields.lastName = userDetails.family_name ?? userDetails['http://wso2.org/claims/lastname'];
          userFields.firstName = userDetails.given_name ?? userDetails['http://wso2.org/claims/firstname'];

          this.aptrinsicService.aptrinsicIdentify(userFields, null);
        })
      ),
    { dispatch: false }
  );
}
