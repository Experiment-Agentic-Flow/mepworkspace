import { Injectable } from '@angular/core';
import { DrawingCompareService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';
import * as DrawingCompareActions from './drawing-compare.actions';

@Injectable()
export class DrawingCompareEffects {
  manualAlignDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCompareActions.manuallyAlignDrawings),
      concatMap((action) =>
        this.drawingCompareService.manuallyAlignDrawings(action.drawingPoints).pipe(
          map((matrix: []) => DrawingCompareActions.manuallyAlignDrawingsSuccess({matrix})),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed')
            );
            return of(DrawingCompareActions.manuallyAlignDrawingsError());
          })
        )
      )
    )
  );

  automaticAlignDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCompareActions.automaticallyAlignDrawings),
      concatMap((action) =>
        this.drawingCompareService
          .automaticallyAlignDrawings(
            action.image1Url,
            action.image2Url,
            action.features,
            action.percent,
            action.baseMatrix,
            action.rotation
          )
          .pipe(
            map((matrix: []) => DrawingCompareActions.automaticallyAlignDrawingsSuccess({matrix})),
            catchError((_) => {
              this.toastService.error(
                this.translocoService.translate('sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed')
              );
              return of(DrawingCompareActions.automaticallyAlignDrawingsError());
            })
          )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private drawingCompareService: DrawingCompareService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}
}
