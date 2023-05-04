import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable()
export class LoginOrchestrationEffects {


  constructor(private actions$: Actions, private readonly router: Router, private featureFlagsService: MepFeatureService,) { }


  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
        this.featureFlagsService.requestFeatureFlags().subscribe(data => {
          console.log("data", data);
        });
      }
      )
    ),
    { dispatch: false }
  );


}
