import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { CloseoutActionTypes, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { merge, of, throwError } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

export const GeneralExpensesResolverService: ResolveFn<boolean> = () => {
  const actions$ = inject(Actions);
  const closeoutFacade = inject(CloseoutFacade);
  const estimatesApi = inject(EstimatesApi);

  const selectedEstimateId = estimatesApi.selectedEstimateId();
  if (!selectedEstimateId) {
    return throwError(() => new Error('No valid estimate selected.'));
  }
  

  const success$ = actions$.pipe(
    ofType(CloseoutActionTypes.GeneralExpenseLoaded),
    switchMap(() => of(true))
  );

  const error$ = actions$.pipe(
    ofType(CloseoutActionTypes.GeneralExpenseLoadError),
    switchMap((error) => {
      console.error('GeneralExpensesResolverService: General Expenses failed to load', error);
      return throwError(() => error);
    })
  );

  closeoutFacade.loadGeneralExpense(selectedEstimateId);
  
  return merge(success$, error$).pipe(take(1));
};
