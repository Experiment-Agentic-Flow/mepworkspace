import { DestroyRef, Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of, merge } from 'rxjs';
import { switchMap, mergeMap, exhaustMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { select, Store } from '@ngrx/store';
import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditSelectors from './bulkedit.selectors';
import { BulkEditService } from '../services/bulkedit-service';
import { BatchUpdateCablesRequest } from './bulkedit.models';
import { CircuitProtectionDeviceType, DeviceCombination, ProtectiveDevice, WebViewService } from '@hcworkspace/electricaldomain/common/data-access';

@Injectable()
export class BulkEditEffects {
  private actions$ = inject(Actions);
  private bulkEditService = inject(BulkEditService);
  private store = inject(Store);
  private webViewService = inject(WebViewService);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.initBulkEdit),
      switchMap(() => of(BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(BulkEditActions.loadBulkEditFailure({ error }));
      })
    )
  );

  getBulkCables$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkCables),
      /**
       * switchMap: If dispatched again (e.g. route re-entry), cancel the stale
       * request and use the latest one.
       * Remark: switchMap is the opposite of exhaustMap
       */
      switchMap((action) =>
        this.bulkEditService.getBulkCables(action.projectId, action.cableIds).pipe(
          map((cables) => BulkEditActions.getBulkCablesSuccess({ cables })),
          catchError((error) => of(BulkEditActions.getBulkCablesFailure({ error })))
        )
      )
    )
  );

  getRowCableOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getRowCableOptionsWithCurrentState),
      withLatestFrom(this.store.pipe(select(BulkEditSelectors.selectRowOptions))),
      /**
       * mergeMap: Each row's options request is independent — allow all
       * concurrent requests to complete (e.g. selecting rows 1, 2, 3 quickly).
       */
      mergeMap(([action, rowOptions]) => {
        const cached = rowOptions[action.cableId];

        // Skip API call if we already have options for this exact state.
        // Note: do NOT check cached.loading here — the reducer sets loading=true
        // synchronously before the effect reads state, so it's always true at this point.
        if (cached?.stateHash === action.stateHash && cached?.options) {
          return of(BulkEditActions.getRowCableOptionsWithCurrentStateSuccess({
            cableId: action.cableId,
            stateHash: action.stateHash,
            options: cached.options,
          }));
        }

        return this.bulkEditService.getCableOptionsWithCurrentState(action.projectId, action.cableId, action.currentState).pipe(
          map((response) =>
            BulkEditActions.getRowCableOptionsWithCurrentStateSuccess({
              cableId: action.cableId,
              stateHash: action.stateHash,
              options: response.options,
            })
          ),
          catchError((error) =>
            of(BulkEditActions.getRowCableOptionsWithCurrentStateFailure({ cableId: action.cableId, error }))
          )
        );
      })
    )
  );

  /**
   * Sends the BatchUpdateCablesRequest to the backend.
   * The pre-edit ViewCable bodies are passed directly in the action
   */
  batchUpdateCables$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchUpdateCables),
      /**
       * exhaustMap: Ignore rapid-fire edits while a batch update is in-flight.
       * The current request completes before accepting the next one.
       * This prevents race conditions where overlapping PATCH requests
       * could apply stale pre-edit states.
       * Remark: exhaustMap is the opposite of switchMap
       */
      exhaustMap((action) => {
        const request: BatchUpdateCablesRequest = {
          cables: action.cables,
          activeCableId: null,
          patch: action.patch,
        };

        return this.bulkEditService.batchUpdateCables(action.projectId, request).pipe(
          map((response) => BulkEditActions.batchUpdateCablesSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchUpdateCablesFailure({ error })))
        );
      })
    )
  );

  // Sends the current state of the cablesthat were modified to the batch-apply endpoint.
  batchApplyCables$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyCables),
      /**
       * exhaustMap: Prevent double-click on the Apply button from sending
       * duplicate requests. Ignore subsequent clicks until the first completes.
       * Remark: switchMap is the opposite of exhaustMap
       */
      exhaustMap((action) =>
        this.bulkEditService.batchApplyCables(action.projectId, action.proposedStates).pipe(
          map((response) => BulkEditActions.batchApplyCablesSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchApplyCablesFailure({ error })))
        )
      )
    )
  );

  //#region Bulk protective devices effects

  getBulkProtectiveDevices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkProtectiveDevices),
      switchMap((action) =>
        this.bulkEditService.getBulkProtectiveDevices(action.projectId, action.filter).pipe(
          map((devices) => BulkEditActions.getBulkProtectiveDevicesSuccess({ devices })),
          catchError((error) => of(BulkEditActions.getBulkProtectiveDevicesFailure({ error })))
        )
      )
    )
  );

  // bulkedit.effects.ts
  bulkChangeDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.bulkChangeDevice),
      mergeMap((action) => {
        // For each target row, build the updated combination and call the backend
        const requests = action.targetRows.map(target => {
          const row = this.store.selectSignal(BulkEditSelectors.selectBulkProtectiveDeviceByKey(
            target.ownerId, target.locationId
          ))();

          // Build updated device with new PD key
          const deviceField = action.deviceType === CircuitProtectionDeviceType.Ocpd ? 'ocpd'
            : action.deviceType === CircuitProtectionDeviceType.AddOnRcd ? 'rcd' : 'afdd';

          const updatedDevice = {
            ...(row?.[deviceField] ?? {} as ProtectiveDevice), // keep existing properties (e.g. options) if present
            protectiveDeviceType: {
              pdKey: {
                manufacturer: action.deviceDataId.manufacturer ?? '',
                family: action.deviceDataId.family ?? '',
                type: action.deviceDataId.type ?? '',
                protection: action.deviceDataId.protection ?? '',
              },
              circuitProtectionDeviceType: action.deviceType,
            },
            isAutoRating: action.isAutoRating,
            rating: action.rating,
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
          };

          const currentState: DeviceCombination = {
            ocpd: deviceField === 'ocpd' ? updatedDevice : row?.ocpd ?? null,
            rcd: deviceField === 'rcd' ? updatedDevice : row?.rcd ?? null,
            afdd: deviceField === 'afdd' ? updatedDevice : row?.afdd ?? null,
          };

          return this.bulkEditService.getCombinationOptionsWithCurrentState(
            action.projectId, target.ownerId, target.locationId, currentState
          ).pipe(
            map(response => BulkEditActions.bulkChangeDeviceRowSuccess({
              ownerId: target.ownerId,
              locationId: target.locationId,
              deviceCombinationEntity: response,
            })),
            catchError(error => of(BulkEditActions.bulkChangeDeviceRowFailure({
              ownerId: target.ownerId,
              locationId: target.locationId,
              error,
            })))
          );
        });

        return merge(...requests);
      })
    )
  );

  batchApplyProtectiveDevices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyProtectiveDevices),
      exhaustMap((action) =>
        this.bulkEditService.batchApplyProtectiveDevices(action.projectId, action.proposedStates).pipe(
          map((response) => BulkEditActions.batchApplyProtectiveDevicesSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchApplyProtectiveDevicesFailure({ error })))
        )
      )
    )
  );

  batchApplyProtectiveDevicesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyProtectiveDevicesSuccess),
      switchMap((action) =>
        of(BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds: action.response.eventIds }))
      )
    )
  );

  emitProtectiveDeviceTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.emitProtectiveDeviceTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });

        return of(BulkEditActions.emitProtectiveDeviceTriggeredEventsSuccess());
      })
    )
  );

  //#endregion

  batchApplyCablesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyCablesSuccess),
      switchMap((action) =>
        of(BulkEditActions.emitBulkCableTriggeredEvents({ eventIds: action.response.eventIds ?? [] }))
      )
    )
  );

  emitBulkCableTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.emitBulkCableTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds
          }
        });
        return of(BulkEditActions.emitBulkCableTriggeredEventsSuccess());
      })
    )
  );

  
  getBulkLoads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkLoads),
      switchMap((action) =>
        this.bulkEditService.getBulkLoads(action.projectId, action.loadIds).pipe(
          map((loads) => BulkEditActions.getBulkLoadsSuccess({ loads })),
          catchError((error) => of(BulkEditActions.getBulkLoadsFailure({ error })))
        )
      )
    )
  );

  getRowLoadOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getRowLoadOptionsWithCurrentState),
      withLatestFrom(this.store.pipe(select(BulkEditSelectors.selectLoadRowOptions))),
      mergeMap(([action, loadRowOptions]) => {
        const cached = loadRowOptions[action.loadId];

        if (cached?.stateHash === action.stateHash && cached?.options) {
          return of(BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess({
            loadId: action.loadId,
            stateHash: action.stateHash,
            options: cached.options,
          }));
        }

        return this.bulkEditService.getLoadOptionsWithCurrentState(action.projectId, action.loadId, action.currentState).pipe(
          map((response) =>
            BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess({
              loadId: action.loadId,
              stateHash: action.stateHash,
              options: response.options,
            })
          ),
          catchError((error) =>
            of(BulkEditActions.getRowLoadOptionsWithCurrentStateFailure({ loadId: action.loadId, error }))
          )
        );
      })
    )
  );
}
