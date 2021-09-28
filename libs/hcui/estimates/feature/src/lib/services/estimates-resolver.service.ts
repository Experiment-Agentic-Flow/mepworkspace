import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { EstimatesFacade, EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';
import { filter, switchMapTo, tap, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class EstimatesResolverService implements Resolve<boolean> {
  isNewEstimatesFeatureEnabled: boolean;

  constructor(private estimatesFacade: EstimatesFacade, private actions$: Actions, private stateService: StateService) {
    this.stateService.featureFlagData$.pipe(take(1)).subscribe((data) => {
      this.isNewEstimatesFeatureEnabled = data.TruEst_NewEstimates;
    });
  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.estimatesFacade.loadAll(this.isNewEstimatesFeatureEnabled);

    const success$ = this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimatesLoaded),
      switchMapTo(this.estimatesFacade.loaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(EstimatesActionTypes.EstimatesLoadError), switchMap((error) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
