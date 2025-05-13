import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Injectable } from '@angular/core';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AllEstimatesResolverService {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private actions$: Actions,
    private projectsApi: ProjectsApi,
  ) { }

  resolve() {
    this.projectsApi.isProjectsLoaded$
      .pipe(
        filter((loaded) => loaded),
        withLatestFrom(this.projectsApi.allProjects$)
      )
      .subscribe(([, allUserProjects]) => {
        console.log("AllEstimatesResolverService");
        this.estimatesFacade.loadAllEstimatesInfo(allUserProjects);

      });


    const success$ =
      this.actions$.pipe(
        ofType(EstimateActions.loadAllEstimatesInfoSuccess),
        map(() => true)
      );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadAllEstimatesInfoFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
