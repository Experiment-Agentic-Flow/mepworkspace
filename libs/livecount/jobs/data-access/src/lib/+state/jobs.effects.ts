import { Injectable } from '@angular/core';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class LivecountJobsEffects {
  constructor(
    private actions$: Actions,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  editEstimateToastMessage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.updateSelectedEstimateSuccess),
        map((action) => {
          if (action.showSuccessToast) {
            this.toastService.success(this.translocoService.translate('mepEstimates.estimates.editEstimateStatus'));
          }
        })
      ),
    { dispatch: false }
  );
}
