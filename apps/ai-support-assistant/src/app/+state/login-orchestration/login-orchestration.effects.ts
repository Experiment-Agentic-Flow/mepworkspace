import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly router: Router,
    private readonly tokenParserService: TokenParserService,
    private readonly authenticateFacade: MepAuthenticateFacade,
  ) {}

  setToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken),
        tap(() => {
          // Go to the projects path, so another redirect is done to the base path
          // which will reload the projects
          this.router.navigate(['']);
        })
      ),
    { dispatch: false }
  );
}
