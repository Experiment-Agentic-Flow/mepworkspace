import { Router } from '@angular/router';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { switchMap, tap } from 'rxjs/operators';
import { forkJoin, Observable, of } from "rxjs";
import { ProcurementProjectsService } from "@hcworkspace/sxui/procurement-projects/data-access";

@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions,
              private router: Router,
              private procurementProjectsService: ProcurementProjectsService) {}

  navigateToProjectLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        switchMap(({projectResponse, selectedBom} ) => {
          let observables: Observable<any>[] = [of(projectResponse)];
          selectedBom && observables.push(this.procurementProjectsService.assignProject(selectedBom.id, projectResponse.id));
          return forkJoin(observables);
        }),
        tap(([projectResponse]) => {
          this.router.navigate([`./projects/${projectResponse.id}`], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );
}
