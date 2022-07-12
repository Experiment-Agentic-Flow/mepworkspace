import { Router } from '@angular/router';
import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs/operators';

@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions, private router: Router) {}

  navigateToProjectLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        tap((action: any) => {
         // this.router.navigate([`./projects/${action.payload.id}`], { state: { waitForResolver: false } });
          this.router.navigate([`libraries`], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );
}
