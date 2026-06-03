import { Injectable } from '@angular/core';
import { Drawing, FileBoundingBoxResult, FileCountResult } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { AllDrawingsTextSearchActions } from './text-search.actions';
import { drawingsQuery } from './drawings.selectors';

@Injectable()
export class DrawingsAllTextSearchEffects {
  readonly countAllDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AllDrawingsTextSearchActions.countAllDrawings),
      withLatestFrom(this.store.select(drawingsQuery.getAllActiveDrawings)),
      switchMap(([{ estimateId, query }, allDrawings]) => {
        const mockDrawingIds = allDrawings
          .filter((d: Drawing) => d.estimateId === estimateId && !d.isNoDrawing)
          .map((d: Drawing) => d.id);
        return this.drawingTextSearchService.countAllDrawings(estimateId, query, mockDrawingIds).pipe(
          map((counts: FileCountResult[]) =>
            AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts })
          ),
          catchError((error: unknown) =>
            of(AllDrawingsTextSearchActions.countAllDrawingsFailure({ error }))
          )
        );
      })
    )
  );

  readonly searchAllDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AllDrawingsTextSearchActions.searchAllDrawings),
      withLatestFrom(this.store.select(drawingsQuery.getAllActiveDrawings)),
      switchMap(([{ estimateId, query }, allDrawings]) => {
        const mockDrawingIds = allDrawings
          .filter((d: Drawing) => d.estimateId === estimateId && !d.isNoDrawing)
          .map((d: Drawing) => d.id);
        return this.drawingTextSearchService.searchAllDrawings(estimateId, query, mockDrawingIds).pipe(
          map((results: FileBoundingBoxResult[]) =>
            AllDrawingsTextSearchActions.searchAllDrawingsSuccess({ results })
          ),
          catchError((error: unknown) =>
            of(AllDrawingsTextSearchActions.searchAllDrawingsFailure({ error }))
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly store: Store,
    private readonly drawingTextSearchService: DrawingTextSearchService
  ) {}
}
