import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { TokenStorageService } from 'libs/electricaldomain/common/data-access/src/lib/token-storage.service';
import { map, withLatestFrom } from 'rxjs/operators';
import { MepAuthenticateActionTypes, MepAuthenticateFacade } from '../../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import * as OrchestrationActions from '../orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  public window = window
  private readonly gainsightHelperService = inject(GainsightHelperService);
  private readonly tokenStorageService = inject(TokenStorageService);
  constructor(private readonly actions$: Actions,
    private readonly router: Router,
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
        this.tokenStorageService.setToken(sessionToken.accessToken);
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
          this.gainsightHelperService.identifyGainsightUser(sessionToken);
        })
      ),
    { dispatch: false }
  );
}