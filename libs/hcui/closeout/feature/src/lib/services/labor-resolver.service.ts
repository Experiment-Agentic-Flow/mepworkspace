import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import {
  BreakdownsPayload,
  CloseoutActionTypes,
  CloseoutFacade,
  loadBreakdownUsingLineItemSuccess,
  loadFinalPricingUsingLineItemFailure,
  loadTotalLaborAndTotalPriceFromLineItemFailure,
  loadTotalLaborAndTotalPriceFromLineItemSuccess,
} from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { combineLatest, merge, of, throwError, forkJoin } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

export const LaborResolverService: ResolveFn<boolean> = () => {
  const actions$ = inject(Actions);
  const closeoutFacade = inject(CloseoutFacade);
  const estimatesApi = inject(EstimatesApi);

  const selectedEstimateId = estimatesApi.selectedEstimateId();
  if (!selectedEstimateId) {
    return throwError(() => new Error('No valid estimate selected.'));
  }

  //Defining success$ and error$ first ensures the resolver reliably subscribes to action streams before any actions are dispatched, preventing race conditions
  const totalLaborLoaded$ = actions$.pipe(ofType(CloseoutActionTypes.TotalLaborLoaded), take(1));
  const finalPricingLoaded$ = actions$.pipe(ofType(CloseoutActionTypes.FinalPricingLoaded), take(1));
  const breakdownLoaded$ = actions$.pipe(ofType(loadBreakdownUsingLineItemSuccess), take(1));

  const success$ = forkJoin([totalLaborLoaded$, finalPricingLoaded$, breakdownLoaded$]).pipe(
    switchMap(() => of(true as boolean))
  );

  const laborLoadError$ = actions$.pipe(ofType(CloseoutActionTypes.LaborLoadError), take(1));
  const finalPricingLoadError$ = actions$.pipe(ofType(CloseoutActionTypes.FinalPricingLoadError), take(1));
  const breakdownLoadError$ = actions$.pipe(ofType(loadFinalPricingUsingLineItemFailure), take(1));

  const totalLaborAndTotalPriceLoadError$ = actions$.pipe(
    ofType(loadTotalLaborAndTotalPriceFromLineItemFailure),
    take(1)
  );
  const laborDetailLoadError$ = actions$.pipe(ofType(CloseoutActionTypes.LoadLineItemError), take(1));

  const error$ = merge(
    laborLoadError$,
    finalPricingLoadError$,
    breakdownLoadError$,
    totalLaborAndTotalPriceLoadError$,
    laborDetailLoadError$
  ).pipe(
    take(1),
    switchMap((error) => {
      console.error('LaborResolverService: Labor failed to load', error);
      return throwError(() => error);
    })
  );

  closeoutFacade.loadTotalLaborAndTotalPriceFromLineItem(selectedEstimateId);
  closeoutFacade.loadLaborDetailFromLineItem(selectedEstimateId);

  // Observables that emit when total labor and price data, and labor detail, are successfully loaded
  const totalLaborAndPriceLoaded$ = actions$.pipe(ofType(loadTotalLaborAndTotalPriceFromLineItemSuccess), take(1));
  const laborDetailLoaded$ = actions$.pipe(ofType(CloseoutActionTypes.LoadLaborDetailFromLineItemSuccess), take(1));

  const waitForSelectors$ = forkJoin([totalLaborAndPriceLoaded$, laborDetailLoaded$]).pipe(
    switchMap(() =>
      combineLatest([closeoutFacade.lineItemTotalLaborAndTotalPrice$, closeoutFacade.lineItemBreakdowns$]).pipe(
        take(1),
        switchMap(([lineItemTotalLaborAndTotalPrice, lineItemBreakdowns]) => {
          const totalLabor = lineItemTotalLaborAndTotalPrice.totalLabor ?? 0;
          const totalPrice = lineItemTotalLaborAndTotalPrice.totalPrice ?? 0;
          const drawingBreakdowns = lineItemBreakdowns.drawingBreakdowns ?? [];
          const wbsBreakdowns = lineItemBreakdowns.wbsBreakdowns ?? [];

          const lineItemPayload: BreakdownsPayload = {
            drawingBreakdowns,
            systemBreakdowns: [],
            totalLabor,
            totalPrice,
            wbsBreakdowns,
          };

          closeoutFacade.loadTotalLaborUsingLineItemData(selectedEstimateId, lineItemPayload);
          closeoutFacade.loadFinalPricingUsingLineItemData(selectedEstimateId, lineItemPayload);
          closeoutFacade.loadBreakdownUsingLineItemData(lineItemPayload, selectedEstimateId);

          return merge(success$, error$).pipe(take(1));
        })
      )
    )
  );
  return merge(error$, waitForSelectors$).pipe(take(1));
};
