import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, exhaustMap, filter, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable()
export class QuantityTakeoffManagerEffects {
  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  delete3DTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.itemDelete),
      concatMap((action) =>
        this.quantityTakeoffService.updateTakeoffItem(action.deleteRequest).pipe(
          map(() => {
            // Set quantityTakeoffIds to undefined - annotation linking not applicable for 3D takeoffs
            return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess({ quantityTakeoffIds: undefined });
          }),
          catchError((error) => {
            return of(QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error }));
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

        return of(QuantityTakeoffManagerAction.set3DObjectsToHighlight({ value: [row.model3DItemIdIndex?.idx] }));
      })
    )
  );

  removePropertyChangeset$ = createEffect(() =>
  this.actions$.pipe(
    ofType(QuantityTakeoffManagerAction.removePropertyChangeset),
    switchMap((action) =>
      this.quantityTakeoffService.updateTakeoffItem(action.removePropertyChangesetRequest).pipe(
        map((result) =>
          QuantityTakeoffManagerAction.setPropertyChangesetRemovalResult({ isSuccess: result })
        ),
        catchError(() =>
          of(QuantityTakeoffManagerAction.setPropertyChangesetRemovalResult({ isSuccess: false }))
        )
      )
    )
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
                error: new Error('Connect files processing failed'),
              });
            }
            return QuantityTakeoffManagerAction.processConnectModelsDataSuccess({ result });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.processConnectModelsDataFailure({ error })))
        );
      })
    )
  );

  publishTakeoffData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.publishTakeoffData),
      exhaustMap(({ takeoffDataPublishRequest }) =>
        this.quantityTakeoffOPFSService.loadEstimateItems(takeoffDataPublishRequest.activeColumns).pipe(
          switchMap((connectFileItems) =>
            this.quantityTakeoffService
              .publishTakeoffData(connectFileItems)
              .pipe(
                map((result) =>
                  result
                    ? QuantityTakeoffManagerAction.publishTakeoffDataSuccess({ result })
                    : QuantityTakeoffManagerAction.publishTakeoffDataFailure({
                        error: new Error('Failed to publish takeoff data'),
                      })
                )
              )
          ),
          catchError((error) => of(QuantityTakeoffManagerAction.publishTakeoffDataFailure({ error })))
        )
      )
    )
  );

  addTakeoffEntries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.addTakeoffEntry),
      switchMap(({ manualTakeoffEntries }) =>
        this.quantityTakeoffService.addManualTakeoffEntries(manualTakeoffEntries).pipe(
          switchMap((result) => {
            if (!result) {
              return of(
                QuantityTakeoffManagerAction.addTakeoffEntryFailure({
                  error: new Error('Failed to add takeoff Entries'),
                })
              );
            }
            // Chain the OPFS service call and map to success/failure actions
            return this.quantityTakeoffOPFSService.addTakeoffEntries(manualTakeoffEntries).pipe(
              map((result) => QuantityTakeoffManagerAction.addTakeoffEntrySuccess({ result })),
              catchError((error) => of(QuantityTakeoffManagerAction.addTakeoffEntryFailure({ error })))
            );
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.addTakeoffEntryFailure({ error })))
        )
      )
    )
  );

  deleteManualTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteManualTakeoff),
      switchMap(({ id }) =>
        this.quantityTakeoffService.deleteManualTakeoffEntry(id).pipe(
          map((result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to delete manual takeoff entry'),
              });
            }
            // Set quantityTakeoffIds to undefined for now
            // In the future, quantityTakeoffIds should be set to relevant ids 
            // when implementing annotation delete as part of manual takeoff deletion
            return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess({ quantityTakeoffIds: undefined });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error })))
        )
      )
    )
  );
}
