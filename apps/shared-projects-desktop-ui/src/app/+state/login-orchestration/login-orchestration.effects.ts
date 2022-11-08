import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
          this.router.navigate(['']) //TODO - We need this effect for sure, but not sure this is the right approach
        })
      ),
    { dispatch: false }
  );
}
