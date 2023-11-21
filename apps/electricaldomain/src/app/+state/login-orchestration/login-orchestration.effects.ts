import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, Router, RouterModule } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { accessTokenConstant } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MepAuthenticateActionTypes, MepAuthenticateFacade, TokenParserService } from '../../../../../../libs/shared/platform/mep-authenticate/data-access/src';

@Injectable()
export class LoginOrchestrationEffects {
  public window = window
  constructor(private readonly actions$: Actions,
    private readonly router: Router,
    private readonly tokenParserService: TokenParserService,
    private readonly authenticateFacade: MepAuthenticateFacade,
    private readonly activatedRoute: ActivatedRoute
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
      }
      )
    ),
    { dispatch: false }
  );
}
