import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import * as MergePropertiesActions from './merge-properties.actions';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';

@Injectable()
export class MergePropertiesEffects {
  private readonly actions$ = inject(Actions);
  private readonly quantityTakeoffService = inject(QuantityTakeoffService);
  private readonly quantityTakeoffOPFSService = inject(QuantityTakeoffOPFSService);

  loadMergeProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.loadMergedProperties),
      switchMap(({ jobId }) =>
        this.quantityTakeoffService.loadMergedProperties(jobId).pipe(
          map((mergedProperties) => MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties })),
          catchError((error) => of(MergePropertiesActions.loadMergedPropertiesFailure({ error })))
        )
      )
    )
  );

  saveMergedProperty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.saveMergedProperty),
      concatMap(({ mergedProperty }) => {
        return this.quantityTakeoffService.saveMergedProperty(mergedProperty).pipe(
          switchMap((savedMergedProperty) => {
            // Calculate and persist the merge property's column values across existing OPFS
            // items/elements before reporting success, so the grid displays them immediately.
            return this.quantityTakeoffOPFSService.applyMergePropertyToExistingItems(savedMergedProperty).pipe(
              map(() => {
                return MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: savedMergedProperty });
              })
            );
          }),
          catchError((error) => {
            return of(MergePropertiesActions.saveMergedPropertyFailure({ error }));
          })
        );
      })
    )
  );

  checkMergePropertyConflicts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.checkMergePropertyConflicts),
      switchMap(({ sources }) =>
        this.quantityTakeoffOPFSService.checkMergePropertyConflicts(sources).pipe(
          map((hasConflict) => MergePropertiesActions.checkMergePropertyConflictsSuccess({ hasConflict })),
          catchError((error) => of(MergePropertiesActions.checkMergePropertyConflictsFailure({ error })))
        )
      )
    )
  );
}
