import { Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { TextSearchActions } from './text-search.actions';

@Injectable()
export class DrawingsTextSearchEffects {
  readonly searchDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.searchDrawing),
      switchMap(({ drawingId, fileKey, query }) =>
        this.drawingTextSearchService.searchDrawing(fileKey, query).pipe(
          map((results) => {
            const matches: FileSearchMatch[] = results.map((r) => ({
              drawingId,
              fileKey: r.fileKey,
              boundingBox: r.boundingBox,
            }));
            return TextSearchActions.searchDrawingSuccess({ drawingId, matches });
          }),
          catchError((error: unknown) =>
            of(TextSearchActions.searchDrawingFailure({ error }))
          )
        )
      )
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly drawingTextSearchService: DrawingTextSearchService
  ) {}
}
