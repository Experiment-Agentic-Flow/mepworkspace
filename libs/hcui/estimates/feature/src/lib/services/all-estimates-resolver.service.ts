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
    private actions$: Actions,
    private stateService: StateService,
  ) { }

  resolve() {
    this.stateService.allUserProjects$.pipe(take(1)).subscribe(allUserProjects=>{
      this.estimatesFacade.loadCustomerEstimates(allUserProjects);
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
