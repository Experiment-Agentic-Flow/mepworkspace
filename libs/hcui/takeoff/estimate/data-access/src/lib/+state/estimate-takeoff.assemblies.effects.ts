import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

@Injectable()
export class EstimateTakeoffAssembliesEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createAssembly),
      concatMap((action) =>
        this.estimateItemService.createAssembly(action.assembly).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createAssemblySuccess({ assembly });
          }),
          catchError((err) => {
            if (err.status === 409) {
              return of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
            } else {
              this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
              return of(EstimateTakeoffActions.estimateTakeoffError());
            }
          })
        )
      )
    )
  );

  editAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.editAssembly),
      concatMap((action) =>
        this.estimateItemService.editAssembly(action.assembly).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.editAssemblySuccess({ assembly });
          }),
          catchError((err) => {
            if (err.status === 409) {
              return of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
            } else {
              this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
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
}
