import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade, EstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { mapTo, switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimatesWithoutProjectResolverService  {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
  ) {}

  resolve() {
    this.estimatesFacade.checkEstimatesWithoutProject();

    const success$ = this.actions$.pipe(ofType(EstimateActions.setHasEstimatesWithoutProject), mapTo(true));

    const error$ = this.actions$.pipe(ofType(EstimateActions.hasEstimatesWithoutProjectError), switchMap((error) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
