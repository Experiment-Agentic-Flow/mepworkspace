import { concatMap, filter, withLatestFrom, switchMap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { StateService } from '../application-services/state.service';

@Injectable()
export class EstimateTakeoffAssembliesEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createAssembly),
      concatMap((action) =>
        this.estimateItemService.createAssembly(action.assembly).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createAssemblySuccess({ assembly });
          }),
          catchError((err) => {
            if (err.status === 409) {
              return of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
            } else {
              this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
              return of(EstimateTakeoffActions.estimateTakeoffError());
            }
          })
        )
      )
    )
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.duplicateAssembly),
      concatMap((action) =>
        this.estimateItemService.duplicateAssembly(action.assembly, true).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.successDuplicate', {
                itemDescription,
              })
            );
            return EstimateTakeoffActions.duplicateAssemblySuccess({ assembly });
          }),
          catchError(() => {
            const itemDescription = action.assembly.itemDescription;
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.failedDuplicate', {
                itemDescription,
              })
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  calculateLengthCountAssemblyPriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities,
        EstimateTakeoffActions.updateAssemblyComponentItem,
        EstimateTakeoffActions.deleteAssemblyComponentItem,
        EstimateTakeoffActions.addAssemblyComponentItem
      ),
      withLatestFrom(this.estimateTakeoffFacade.selectedLineItem$, this.stateService.isPriceLaborSplitEnabled$),
      filter(([_, selectedEstimateLineItem]) => selectedEstimateLineItem.isAssembly),
      switchMap(([_, selectedEstimateLineItem, isPriceLaborSplitEnabled]) => {
        return this.estimateItemService
          .calculateLengthCountAssemblyPriceLabor(selectedEstimateLineItem, false, isPriceLaborSplitEnabled)
          .pipe(
            map((response) => {
              return EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess({ calculated: response });
            }),
            catchError(() => {
              this.toastService.error(
                this.translocoService.translate('estimateTakeoff.addItem.assemblyPriceLaborCalculationError')
              );
              return of(EstimateTakeoffActions.calculateAssemblyPriceLaborFailed());
            })
          );
      })
    )
  );
}
