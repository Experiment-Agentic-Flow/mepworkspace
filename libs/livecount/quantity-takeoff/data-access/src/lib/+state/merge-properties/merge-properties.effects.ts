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
      ofType(MergePropertiesActions.loadMergeProperties),
      switchMap(({ jobId }) =>
        this.mergePropertiesService.loadMergedProperties(jobId).pipe(
          map((mergeProperties) => MergePropertiesActions.loadMergePropertiesSuccess({ mergeProperties })),
          catchError((error) => of(MergePropertiesActions.loadMergePropertiesFailure({ error })))
        )
      )
    )
  );

  saveMergeProperty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MergePropertiesActions.saveMergeProperty),
      concatMap(({ mergeProperty }) =>
        this.mergePropertiesService.saveMergedProperties(mergeProperty).pipe(
          map((savedMergeProperty) =>
            MergePropertiesActions.saveMergePropertySuccess({ mergeProperty: savedMergeProperty })
          ),
          catchError((error) => of(MergePropertiesActions.saveMergePropertyFailure({ error })))
        )
      )
    )
  );
}
