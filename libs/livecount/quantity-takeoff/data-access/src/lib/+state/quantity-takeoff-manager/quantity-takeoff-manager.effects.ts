import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, exhaustMap, filter, map, raceWith, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { toObservable } from '@angular/core/rxjs-interop';

@Injectable()
export class QuantityTakeoffManagerEffects {
  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  deleteTakeoffItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.itemDelete),
      concatMap((action) =>
        this.quantityTakeoffService.deleteTakeoffItem(action.id).pipe(
          map((quantityTakeoffIds) => {
            return QuantityTakeoffManagerAction.itemDeleteSuccess({ quantityTakeoffIds: quantityTakeoffIds });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed')
            );
            return of(QuantityTakeoffManagerAction.itemDeleteFailed());
          })
        )
      )
    )
  );

  highlight3DObjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowSelected),
      switchMap((action) => {
        const row = action.value;

        if (!row || row.origin === OriginType.manual) {
          return of(QuantityTakeoffManagerAction.clear3DObjectsToHighlight());
        }

        if (row.parentId === null && (row.origin === OriginType.model3D || row.origin === OriginType.varies)) {
          return this.quantityTakeoffService.getModel3DIndicesAssociatedWithTakeoffItem(row.estimateId, row.id).pipe(
            map((value) => QuantityTakeoffManagerAction.set3DObjectsToHighlight({ value })),
            catchError(() => of(QuantityTakeoffManagerAction.clear3DObjectsToHighlight()))
          );
        }

        return of(QuantityTakeoffManagerAction.set3DObjectsToHighlight({ value: [row.model3DItemIdIndex.idx] }));
      })
    )
  );

  restoreQuantity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.restoreQuantity),
      switchMap((action) => {
        return this.quantityTakeoffService.restoreTakeoffQuantity(action.restoreRequest).pipe(
          map((restoreStatus) => {
            return QuantityTakeoffManagerAction.restoreQuantitySuccess({ restoreStatus: restoreStatus });
          })
        );
      })
    )
  );

  drawingSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsEvents.drawingSelected),
      filter(() => this.featureFlagsApi.getFlagStatus('LC_3dQuantityTakeoff')()),
      map(() => {
        return QuantityTakeoffManagerAction.setDrawingSelected({ drawingSelected: true });
      })
    )
  );

  loadActiveProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.loadActiveProperties),
      switchMap(({ estimateId }) =>
        this.quantityTakeoffService.getActiveProperties(estimateId).pipe(
          map((activeProperties) => QuantityTakeoffManagerAction.loadActivePropertiesSuccess({ activeProperties })),
          catchError((error) => of(QuantityTakeoffManagerAction.loadActivePropertiesFailure({ error })))
        )
      )
    )
  );

  downloadConnectModelsData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.downloadConnectModels),
      switchMap(({ jobModelsList }) =>
        this.quantityTakeoffOPFSService.downloadConnectModels(jobModelsList).pipe(
          map((result) => {
            return QuantityTakeoffManagerAction.downloadConnectModelsSuccess({
              result,
              jobModelsList,
            });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.downloadConnectModelsFailure({ error })))
        )
      )
    )
  );

  processConnectModelsData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        QuantityTakeoffManagerAction.downloadConnectModelsSuccess,
        QuantityTakeoffManagerAction.processModelUpdates
      ),
      switchMap((action) => {
        return this.quantityTakeoffOPFSService.processConnectFilesData(action.jobModelsList).pipe(
          map((result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.processConnectModelsDataFailure({ 
                error: new Error('Connect files processing failed') 
              });
            }
            return QuantityTakeoffManagerAction.processConnectModelsDataSuccess({ result });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.processConnectModelsDataFailure({ error })))
        );
      })
    )
  );

  exposeTakeoffData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.exposeTakeoffData),
      exhaustMap(({ exposeTakeoffDataRequest }) =>
        this.quantityTakeoffOPFSService.loadEstimateItems(
          exposeTakeoffDataRequest.estimateId,
          exposeTakeoffDataRequest.activeColumns
        ).pipe(
          switchMap((connectFileItems) =>
            this.quantityTakeoffService.exposeTakeoffData(connectFileItems).pipe(
              map((result) => 
                result 
                  ? QuantityTakeoffManagerAction.exposeTakeoffDataSuccess({ result }) 
                  : QuantityTakeoffManagerAction.exposeTakeoffDataFailure({ error: new Error('Failed to expose takeoff data') })
              )
            )
          ),
          catchError((error) =>
            of(QuantityTakeoffManagerAction.exposeTakeoffDataFailure({ error }))
          )
        )
      )
    )
  );
}
