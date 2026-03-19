import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, map, catchError, withLatestFrom, filter } from 'rxjs/operators';
import { select, Store } from '@ngrx/store';
import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditFeature from './bulkedit.reducer';
import * as BulkEditSelectors from './bulkedit.selectors';
import { BulkEditService } from '../services/bulkedit-service';
import { BatchUpdateCablesRequest } from './bulkedit.models';

@Injectable()
export class BulkEditEffects {
  private actions$ = inject(Actions);
  private bulkEditService = inject(BulkEditService);
  private store = inject(Store);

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
      switchMap((action) =>
        this.bulkEditService.getBulkCables(action.projectId).pipe(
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
      switchMap(([action, rowOptions]) => {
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
      switchMap((action) => {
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
}
