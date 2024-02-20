import { Injectable } from '@angular/core';
import { EstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, Observable, merge, of, throwError } from 'rxjs';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService  {
  estimates$: Observable<any>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateDataService: StateService,
    private actions$: Actions,
  ) {}

  resolve() {
    combineLatest([
      this.estimateDataService.featureFlagData$,
      this.estimateDataService.allUserProjects$,
      this.estimateDataService.isProjectsLoaded$,
    ]).pipe(
      filter(([,, isLoaded]) => isLoaded),
      map(([featureFlagData, allUserProjects, _]) => {
        if (!!featureFlagData?.TruEst_DEV_DuplicateEstimate) {
          this.estimatesFacade.loadCustomerEstimates(allUserProjects);
        }
      })
    );

    const duplicateEstimateFlagDisabled$ = this.estimateDataService.featureFlagData$.pipe(
      filter(featureFlagData => !featureFlagData?.TruEst_DEV_DuplicateEstimate),
      take(1),
      switchMap(() => of(true))
    );

    const success$ =
      this.estimatesFacade.loaded$ ||
      this.actions$.pipe(
        ofType(EstimateActions.loadCustomerEstimatesSuccess),
        map(() => true)
      );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadCustomerEstimatesFailed),
      switchMap((error) => throwError(() => error))
    );

    return merge(duplicateEstimateFlagDisabled$, success$, error$).pipe(take(1));
  }
}
