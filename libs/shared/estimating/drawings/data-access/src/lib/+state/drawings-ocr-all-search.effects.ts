import { Injectable } from '@angular/core';
import { Drawing, OcrDrawingBboxResult, OcrDrawingCountResult } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { DrawingOcrSearchApiService } from '../api-services/drawing-ocr-search-api.service';
import { OcrAllDrawingsSearchActions } from './ocr-search.actions';
import { drawingsQuery } from './drawings.selectors';

@Injectable()
export class DrawingsOcrAllSearchEffects {
  readonly countAllDrawingsOcr$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OcrAllDrawingsSearchActions.countAllDrawingsOcr),
      withLatestFrom(this.store.select(drawingsQuery.getAllActiveDrawings)),
      switchMap(([{ estimateId, query }, allDrawings]) => {
        const mockDrawingIds = allDrawings
          .filter((d: Drawing) => d.estimateId === estimateId && !d.isNoDrawing)
          .map((d: Drawing) => d.id);
        return this.drawingOcrSearchApiService.countAllDrawingsOcr(estimateId, query, mockDrawingIds).pipe(
          map((counts: OcrDrawingCountResult[]) =>
            OcrAllDrawingsSearchActions.countAllDrawingsOcrSuccess({ counts })
          ),
          catchError((error: unknown) =>
            of(OcrAllDrawingsSearchActions.countAllDrawingsOcrFailure({ error }))
          )
        );
      })
    )
  );

  readonly searchAllDrawingsOcr$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OcrAllDrawingsSearchActions.searchAllDrawingsOcr),
      withLatestFrom(this.store.select(drawingsQuery.getAllActiveDrawings)),
      switchMap(([{ estimateId, query }, allDrawings]) => {
        const mockDrawingIds = allDrawings
          .filter((d: Drawing) => d.estimateId === estimateId && !d.isNoDrawing)
          .map((d: Drawing) => d.id);
        return this.drawingOcrSearchApiService.searchAllDrawingsOcr(estimateId, query, mockDrawingIds).pipe(
          map((results: OcrDrawingBboxResult[]) =>
            OcrAllDrawingsSearchActions.searchAllDrawingsOcrSuccess({ results })
          ),
          catchError((error: unknown) =>
            of(OcrAllDrawingsSearchActions.searchAllDrawingsOcrFailure({ error }))
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly store: Store,
    private readonly drawingOcrSearchApiService: DrawingOcrSearchApiService
  ) {}
}
