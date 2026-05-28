import { Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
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
        this.drawingOcrSearchApiService.searchDrawing(fileKey, query).pipe(
          map((results) => {
            const matches: FileSearchMatch[] = results.map((r) => ({
              drawingId,
              fileKey: r.fileKey,
              boundingBox: r.boundingBox,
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
