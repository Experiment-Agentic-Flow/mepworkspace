import { Injectable } from '@angular/core';
import { FileCountResult } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { AllDrawingsTextSearchActions } from './text-search.actions';

@Injectable()
export class DrawingsAllTextSearchEffects {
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

  constructor(
    private readonly actions$: Actions,
    private readonly drawingTextSearchService: DrawingTextSearchService
  ) {}
}
