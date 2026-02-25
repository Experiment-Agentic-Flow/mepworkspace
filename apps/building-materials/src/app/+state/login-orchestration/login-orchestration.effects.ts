import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { FileProcessingActions } from '@hcworkspace/building-materials/file-processing/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router
  ) {}

  setToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken),
        tap(() => {
          this.router.navigate(['file-processing']);
        })
      ),
    { dispatch: false }
  );

  loggedOut$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LogoutSuccess),
      switchMap(() => {
        window.localStorage.clear();

        caches.keys().then((keys) => {
          keys.forEach((key) => caches.delete(key));
        });

        return of(FileProcessingActions.resetState());
      })
    )
  );
}
