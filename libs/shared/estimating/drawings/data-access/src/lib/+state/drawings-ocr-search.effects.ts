import { Injectable } from '@angular/core';
import { OcrSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DrawingOcrSearchApiService } from '../api-services/drawing-ocr-search-api.service';
import { OcrSearchActions } from './ocr-search.actions';

@Injectable()
export class DrawingsOcrSearchEffects {
  readonly searchDrawingOcr$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OcrSearchActions.searchDrawingOcr),
      switchMap(({ drawingId, fileKey, query }) =>
        this.drawingOcrSearchApiService.searchDrawingOcr(fileKey, query).pipe(
          map((results) => {
            const matches: OcrSearchMatch[] = results.map((r) => ({
              drawingId,
              fileKey: r.fileKey,
              bbox: r.bbox,
            }));
            return OcrSearchActions.searchDrawingOcrSuccess({ drawingId, matches });
          }),
          catchError((error: unknown) =>
            of(OcrSearchActions.searchDrawingOcrFailure({ error }))
          )
        )
      )
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly drawingOcrSearchApiService: DrawingOcrSearchApiService
  ) {}
}
