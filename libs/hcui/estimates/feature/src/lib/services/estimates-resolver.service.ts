import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { Observable, merge, of, throwError } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService {
  estimates$: Observable<any>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateDataService: StateService,
    private actions$: Actions
  ) {}

  resolve() {
    this.estimateDataService.isProjectsLoaded$
      .pipe(
        filter((loaded) => loaded),
        withLatestFrom(
          this.estimateDataService.allUserProjects$,
          this.estimateDataService.featureFlagData$,
          this.estimatesFacade.selectedEstimateId$
        )
      )
      .subscribe(([, allUserProjects, featureFlagData, selectedEstimateId]) => {
        //clear the selected estimate if defined, otherwise its associated project will be unnecessary loaded in effects
        if (selectedEstimateId) {
          this.estimatesFacade.clearSelectedEstimate();
        }
        if (!!featureFlagData?.TruEst_DEV_DuplicateEstimate) {
          this.estimatesFacade.loadAllEstimatesInfo(allUserProjects);
        }
      });

    const duplicateEstimateFlagDisabled$ = this.estimateDataService.featureFlagData$.pipe(
      filter((featureFlagData) => !featureFlagData?.TruEst_DEV_DuplicateEstimate),
      take(1),
      switchMap(() => of(true))
    );

    const success$ =
      this.estimatesFacade.loaded$ ||
      this.actions$.pipe(
        ofType(EstimateActions.loadAllEstimatesInfoSuccess),
        map(() => true)
      );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadAllEstimatesInfoFailure),
      switchMap((error) => throwError(() => error))
    );

    return merge(duplicateEstimateFlagDisabled$, success$, error$).pipe(take(1));
  }
}
