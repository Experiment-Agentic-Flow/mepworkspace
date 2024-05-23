import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AllEstimatesResolverService {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
    private stateService: StateService,
  ) { }

  resolve() {
    this.stateService.isProjectsLoaded$
      .pipe(
        filter((loaded) => loaded),
        withLatestFrom(this.stateService.allUserProjects$)
      )
      .subscribe(([, allUserProjects]) => {
        this.estimatesFacade.loadAllEstimatesInfo(allUserProjects);
      });


    const success$ =
      this.estimatesFacade.loaded$ ||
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
