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
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly gainsightHelperService = inject(GainsightHelperService);
  private readonly tokenStorageService = inject(TokenStorageService);
  private readonly authenticateFacade = inject(MepAuthenticateFacade);
  private readonly activatedRoute = inject(ActivatedRoute);

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      withLatestFrom(
        this.authenticateFacade.sessionToken$,
      ),
      map(([_, sessionToken]) => {
        this.tokenStorageService.setToken(sessionToken.accessToken);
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