import { inject, Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { TextSearchActions } from './text-search.actions';

@Injectable()
export class DrawingsTextSearchEffects {
  private readonly actions$ = inject(Actions);
  private readonly drawingTextSearchService = inject(DrawingTextSearchService);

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
}
