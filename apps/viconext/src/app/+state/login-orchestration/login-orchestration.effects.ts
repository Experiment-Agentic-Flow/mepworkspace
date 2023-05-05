import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from "../../../environments/environment";

@Injectable()
export class LoginOrchestrationEffects {

  constructor(private actions$: Actions, private readonly router: Router,private httpClient: HttpClient,  private mepAuthenticateFacade: MepAuthenticateFacade) { }
    
  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
        this.getFeatureFlagsAndRedirectTO();      
      })
    ),
    { dispatch: false }
  );

  private getFeatureFlagsAndRedirectTO() {
    this.httpClient.get<string[]>(environment.featureFlagURI + '/v3/flags/listavailable').subscribe(data => {
      if((data === undefined || !(data.includes(environment.VicoNext_Access)))){
        this.mepAuthenticateFacade.logout();
      } 
    });
  }
}
