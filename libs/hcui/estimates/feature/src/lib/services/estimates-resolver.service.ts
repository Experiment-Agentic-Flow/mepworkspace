import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { mapTo, switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService  {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
  ) {}

  resolve() {
    this.estimatesFacade.loadEstimatesInfo();

    const success$ = this.actions$.pipe(ofType(EstimateActions.loadEstimatesInfoSuccess), mapTo(true));

    const error$ = this.actions$.pipe(ofType(EstimateActions.loadEstimatesInfoFailure), switchMap((error) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
