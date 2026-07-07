import { inject, Injectable } from '@angular/core';
import { FileCountResult } from '@hcworkspace/shared/estimating/text-search/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { AllDrawingsTextSearchActions } from './text-search.actions';

@Injectable()
export class DrawingsAllTextSearchEffects {
  private readonly actions$ = inject(Actions);
  private readonly drawingTextSearchService = inject(DrawingTextSearchService);

  readonly countAllDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AllDrawingsTextSearchActions.countAllDrawings),
      switchMap(({ estimateId, query }) =>
        this.drawingTextSearchService.countAllDrawings(estimateId, query).pipe(
          map((counts: FileCountResult[]) =>
            AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts })
          ),
          catchError((error: unknown) =>
            of(AllDrawingsTextSearchActions.countAllDrawingsFailure({ error }))
          )
        )
      )
    )
  );
}
