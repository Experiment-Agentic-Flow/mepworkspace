import { inject, Injectable } from '@angular/core';
import { WebViewService } from '@hcworkspace/electricaldomain/common/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { from, merge, of } from 'rxjs';
import { catchError, concatMap, exhaustMap, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { BulkEditExtraInfoProviderService } from '../services/bulkedit-extraInfo-provider-service';
import { BulkEditService } from '../services/bulkedit-service';
import * as BulkEditActions from './bulkedit.actions';
import {
  BatchUpdateCablesRequest,
  BatchUpdateDeviceCombinationRequest,
  BatchUpdateDistributionBoardsRequest,
  BatchUpdateLoadsRequest,
  BulkEditExtraColumnInfo,
  CustomColumn,
} from './bulkedit.models';
import * as BulkEditSelectors from './bulkedit.selectors';

@Injectable()
export class BulkEditEffects {
  private actions$ = inject(Actions);
  private bulkEditService = inject(BulkEditService);
  private store = inject(Store);
  private webViewService = inject(WebViewService);
  private extraInfoProviderService = inject(BulkEditExtraInfoProviderService);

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
        merge(
          of(BulkEditActions.waitForExtraInfo({ discriminator: 'cable' })),
          this.bulkEditService.getBulkCables(action.projectId, action.cableIds).pipe(
            map((cables) => BulkEditActions.getBulkCablesSuccess({ cables })),
            catchError((error) => of(BulkEditActions.getBulkCablesFailure({ error })))
          )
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
          return of(
            BulkEditActions.getRowCableOptionsWithCurrentStateSuccess({
              cableId: action.cableId,
              stateHash: action.stateHash,
              options: cached.options,
            })
          );
        }

        return this.bulkEditService
          .getCableOptionsWithCurrentState(action.projectId, action.cableId, action.currentState)
          .pipe(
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

  // Sends the current state of the cables that were modified to the batch-apply endpoint.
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

  // Sends the current state of the loads that were modified to the batch-apply endpoint.
  batchApplyLoads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyLoads),
      /**
       * exhaustMap: Prevent double-click on the Apply button from sending
       * duplicate requests. Ignore subsequent clicks until the first completes.
       */
      exhaustMap((action) =>
        this.bulkEditService.batchApplyLoads(action.projectId, action.proposedStates).pipe(
          map((response) => BulkEditActions.batchApplyLoadsSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchApplyLoadsFailure({ error })))
        )
      )
    )
  );

  //#region Bulk protective devices effects

  getBulkProtectiveDevices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkProtectiveDevices),
      switchMap((action) =>
        merge(
          of(BulkEditActions.waitForExtraInfo({ discriminator: 'pd' })),
          this.bulkEditService.getBulkProtectiveDevices(action.projectId, action.filter).pipe(
            map((response) => BulkEditActions.getBulkProtectiveDevicesSuccess({ response })),
            catchError((error) => of(BulkEditActions.getBulkProtectiveDevicesFailure({ error })))
          )
        )
      )
    )
  );

  batchUpdateProtectiveDevices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchUpdateProtectiveDevices),
      /**
       * exhaustMap: Ignore rapid-fire edits while a batch update is in-flight.
       * The current request completes before accepting the next one.
       * This prevents race conditions where overlapping PATCH requests
       * could apply stale pre-edit states.
       * Remark: exhaustMap is the opposite of switchMap
       */
      exhaustMap((action) => {
        const request: BatchUpdateDeviceCombinationRequest = {
          devicesToUpdate: action.devices,
          appliedStates: action.toBeAppliedStates,
        };

        return this.bulkEditService.batchUpdateDeviceCombinations(action.projectId, request).pipe(
          map((response) => BulkEditActions.batchUpdateProtectiveDevicesSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchUpdateProtectiveDevicesFailure({ error })))
        );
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
        of(BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds: action.response.eventIds ?? [] }))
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
            eventIds: action.eventIds,
          },
        });
        return of(BulkEditActions.emitBulkCableTriggeredEventsSuccess());
      })
    )
  );

  batchApplyLoadsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyLoadsSuccess),
      switchMap((action) =>
        of(BulkEditActions.emitBulkLoadTriggeredEvents({ eventIds: action.response.eventIds ?? [] }))
      )
    )
  );

  emitBulkLoadTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.emitBulkLoadTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });
        return of(BulkEditActions.emitBulkLoadTriggeredEventsSuccess());
      })
    )
  );

  waitForExtraInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BulkEditActions.waitForExtraInfo),
        tap((action) => {
          this.extraInfoProviderService.requestExtraInfo(action.discriminator);
        })
      ),
    { dispatch: false }
  );

  getBulkDistributionBoards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkDistributionBoards),
      switchMap((action) =>
        merge(
          of(BulkEditActions.waitForExtraInfo({ discriminator: 'distributionBoard' })),
          this.bulkEditService.getBulkDistributionBoards(action.projectId, action.loadIds ?? undefined).pipe(
            map((distributionBoards) => BulkEditActions.getBulkDistributionBoardsSuccess({ distributionBoards })),
            catchError((error) => of(BulkEditActions.getBulkDistributionBoardsFailure({ error })))
          )
        )
      )
    )
  );

  getRowBulkDistributionOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getRowBulkDistributionOptionsWithCurrentState),
      withLatestFrom(this.store.pipe(select(BulkEditSelectors.selectDistributionBoardRowOptions))),
      mergeMap(([action, distributionBoardRowOptions]) => {
        const cached = distributionBoardRowOptions[action.distributionBoardId];

        if (cached?.stateHash === action.stateHash && cached?.options) {
          return of(
            BulkEditActions.getRowBulkDistributionOptionsWithCurrentStateSuccess({
              distributionBoardId: action.distributionBoardId,
              stateHash: action.stateHash,
              options: cached.options,
            })
          );
        }

        return this.bulkEditService
          .getDistributionBoardOptionsWithCurrentState(
            action.projectId,
            action.distributionBoardId,
            action.currentState
          )
          .pipe(
            map((response) =>
              BulkEditActions.getRowBulkDistributionOptionsWithCurrentStateSuccess({
                distributionBoardId: action.distributionBoardId,
                stateHash: action.stateHash,
                options: response.options,
              })
            ),
            catchError((error) =>
              of(
                BulkEditActions.getRowBulkDistributionOptionsWithCurrentStateFailure({
                  distributionBoardId: action.distributionBoardId,
                  error,
                })
              )
            )
          );
      })
    )
  );

  batchUpdateDistributionBoards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchUpdateDistributionBoards),
      exhaustMap((action) => {
        const request: BatchUpdateDistributionBoardsRequest = {
          distributionBoards: action.distributionBoards,
          activeDistributionBoardId: null,
          patch: action.patch,
        };

        return this.bulkEditService.batchUpdateDistributionBoards(action.projectId, request).pipe(
          map((response) => BulkEditActions.batchUpdateDistributionBoardsSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchUpdateDistributionBoardsFailure({ error })))
        );
      })
    )
  );

  batchApplyDistributionBoards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyDistributionBoards),
      exhaustMap((action) =>
        this.bulkEditService.batchApplyDistributionBoards(action.projectId, action.proposedStates).pipe(
          map((response) => BulkEditActions.batchApplyDistributionBoardsSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchApplyDistributionBoardsFailure({ error })))
        )
      )
    )
  );

  batchApplyDistributionBoardsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchApplyDistributionBoardsSuccess),
      switchMap((action) =>
        of(BulkEditActions.emitBulkDistributionBoardTriggeredEvents({ eventIds: action.response.eventIds ?? [] }))
      )
    )
  );

  emitBulkDistributionBoardTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.emitBulkDistributionBoardTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });

        return of(BulkEditActions.emitBulkDistributionBoardTriggeredEventsSuccess());
      })
    )
  );

  getBulkLoads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkLoads),
      switchMap((action) =>
        merge(
          of(BulkEditActions.waitForExtraInfo({ discriminator: 'load' })),
          this.bulkEditService.getBulkLoads(action.projectId, action.loadIds ?? undefined).pipe(
            map((loads) => BulkEditActions.getBulkLoadsSuccess({ loads })),
            catchError((error) => of(BulkEditActions.getBulkLoadsFailure({ error })))
          )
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
          return of(
            BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess({
              loadId: action.loadId,
              stateHash: action.stateHash,
              options: cached.options,
            })
          );
        }

        return this.bulkEditService
          .getLoadOptionsWithCurrentState(action.projectId, action.loadId, action.currentState)
          .pipe(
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

  /**
   * Sends the BatchUpdateLoadsRequest to the backend.
   * The pre-edit ViewLoad bodies are passed directly in the action.
   */
  batchUpdateLoads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchUpdateLoads),
      /**
       * exhaustMap: Ignore rapid-fire edits while a batch update is in-flight.
       * The current request completes before accepting the next one.
       * This prevents race conditions where overlapping PATCH requests
       * could apply stale pre-edit states.
       */
      exhaustMap((action) => {
        const request: BatchUpdateLoadsRequest = {
          loads: action.loads,
          activeLoadId: null,
          patch: action.patch,
        };

        return this.bulkEditService.batchUpdateLoads(action.projectId, request).pipe(
          map((response) => BulkEditActions.batchUpdateLoadsSuccess({ response })),
          catchError((error) => of(BulkEditActions.batchUpdateLoadsFailure({ error })))
        );
      })
    )
  );

  /**
   * Sends the BatchCalculateCurrentRequest to the backend.
   * On success, the reducer updates loading.current for each load in the response.
   */
  batchCalculateCurrent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.batchCalculateCurrent),
      /**
       * concatMap: Each calculation targets different loadIds — all results are
       * needed. Queue sequentially so no request is dropped or cancelled, and
       * the batchUpdatingLoads flag stays consistent.
       */
      concatMap((action) => {
        return this.bulkEditService.batchCalculateCurrent(action.request).pipe(
          map((response) =>
            BulkEditActions.batchCalculateCurrentSuccess({ response, requestItems: action.request.items })
          ),
          catchError((error) =>
            of(BulkEditActions.batchCalculateCurrentFailure({ error, requestItems: action.request.items }))
          )
        );
      })
    )
  );

  updateExtraInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.updateExtraInfo),
      withLatestFrom(this.store.pipe(select(BulkEditSelectors.selectExtraInfo))),
      switchMap(([action, extraInfo]) => {
        let columns = action.ExtraInfo?.Columns ?? [];
        console.log('Columns length:', columns.length);
        if (!columns || columns.length === 0) {
          console.log('No columns found in action payload, falling back to extraInfo from state');
          columns = (extraInfo?.Columns as BulkEditExtraColumnInfo[]) ?? [];
        }
        const customColumns: CustomColumn[] = columns.map((col) => ({
          colId: col.Name,
          dataField: col.Name,
          caption: col.Caption,
          visibleIndex: col.ColumnIndex,
          width: col.Width,
          allowSorting: true,
          allowFiltering: true,
        }));

        const columnValues: Record<string, Record<string, any>> = {};
        columns
          .filter((col) => col.Name != null && col.Values != null)
          .forEach((col) => {
            Object.entries(col.Values!).forEach(([key, value]) => {
              if (!columnValues[key]) {
                columnValues[key] = {};
              }
              columnValues[key][col.Name!] = value;
            });
          });

        return from([
          BulkEditActions.updateExtraColumns({ Columns: customColumns }),
          BulkEditActions.updateExtraColumnsValues({ values: columnValues }),
        ]);
      })
    )
  );
}
