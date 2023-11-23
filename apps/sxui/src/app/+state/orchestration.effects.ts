import { Router } from '@angular/router';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { forkJoin, Observable, of } from "rxjs";
import { ProcurementProjectsService, SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";

@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions,
              private router: Router,
              private procurementProjectsService: ProcurementProjectsService,
              private projectsFacade: SxuiProjectsFacade) {}

  navigateToProjectLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        withLatestFrom(this.projectsFacade.selectedBom$),
        switchMap(([action, selectedBom] ) => {
          let observables: Observable<any>[] = [of(action.payload)];
          selectedBom && observables.push(this.procurementProjectsService.assignProject(selectedBom.id, action.payload.id));
          return forkJoin(observables);
        }),
        tap(([projectResponse]) => {
          this.router.navigate([`./projects/${projectResponse.id}`], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );
}
