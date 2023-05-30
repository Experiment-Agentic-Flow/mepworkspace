import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private httpClient: HttpClient,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  setToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken),
        tap(() => {
          this.getFeatureFlagsAndRedirectTo();
        })
      ),
    { dispatch: false }
  );

  private getFeatureFlagsAndRedirectTo() {
    this.httpClient.get<string[]>(environment.featureFlagURI + '/v3/flags/listavailable').subscribe((data) => {
      if (data === undefined || !data.includes(environment.VicoNext_Access)) {
        alert('Access Denied');
        this.mepAuthenticateFacade.logout();
      } else {
        this.router.navigate(['graphical-takeoff']);
      }
    });
  }
}
