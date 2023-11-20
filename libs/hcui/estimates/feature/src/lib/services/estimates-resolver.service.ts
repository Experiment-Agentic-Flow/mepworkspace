import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, of, throwError } from 'rxjs';
import { filter, mapTo, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService  {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateDataService: StateService,
    private actions$: Actions,
  ) {}

  resolve() {
    this.estimateDataService.featureFlagData$.pipe(
      filter(featureFlagData => !!featureFlagData?.TruEst_DEV_DuplicateEstimate),
      take(1)).subscribe(() => this.estimatesFacade.loadEstimatesInfo());

    const duplicateEstimateFlagDisabled$ = this.estimateDataService.featureFlagData$.pipe(
      filter(featureFlagData => !featureFlagData?.TruEst_DEV_DuplicateEstimate),
      take(1),
      switchMap(() => of(true))
    );

    const success$ = this.actions$.pipe(ofType(EstimateActions.loadEstimatesInfoSuccess), mapTo(true));

    const error$ = this.actions$.pipe(ofType(EstimateActions.loadEstimatesInfoFailure), switchMap((error) => throwError(error)));

    return merge(duplicateEstimateFlagDisabled$, success$, error$).pipe(take(1));
  }
}
