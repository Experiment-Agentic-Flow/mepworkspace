import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesService } from '../../services/merge-properties.service';

@Injectable()
export class MergePropertiesEffects {
  private readonly actions$ = inject(Actions);
  private readonly mergePropertiesService = inject(MergePropertiesService);

  loadMergeProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.loadMergedProperties),
      switchMap(({ jobId }) =>
        this.mergePropertiesService.loadMergedProperties(jobId).pipe(
          map((mergedProperties) => MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties })),
          catchError((error) => of(MergePropertiesActions.loadMergedPropertiesFailure({ error })))
        )
      )
    )
  );

  saveMergedProperty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.saveMergedProperty),
      concatMap(({ mergedProperty }) =>
        this.mergePropertiesService.saveMergedProperty(mergedProperty).pipe(
          map((savedMergeProperty) =>
            MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: savedMergeProperty })
          ),
          catchError((error) => of(MergePropertiesActions.saveMergedPropertyFailure({ error })))
        )
      )
    )
  );
}
