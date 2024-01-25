import { Injectable } from '@angular/core';
import { EstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, throwError } from 'rxjs';
import { distinctUntilChanged, map, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AllEstimatesResolverService {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private actions$: Actions
  ) {}

  resolve() {
    combineLatest([this.stateService.allUserProjects$, this.stateService.isProjectsLoaded$])
      .pipe(
        distinctUntilChanged((prev, curr) => prev[0] !== curr[0] || prev[1] !== curr[1])
      )
      .subscribe(([allUserProjects, isProjectsLoaded]) => {
        if (!isProjectsLoaded) {
          this.stateService.loadCustomerProjects();
        } else {
          const projectsIds = allUserProjects.map((project) => project.id);
          this.estimatesFacade.loadCustomerEstimates(projectsIds);
        }
      });

    const success$ =
      this.estimatesFacade.loaded$ ||
      this.actions$.pipe(
        ofType(EstimateActions.loadCustomerEstimatesSuccess),
        map(() => true)
      );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadCustomerEstimatesFailed),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
