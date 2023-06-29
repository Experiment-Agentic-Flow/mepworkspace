import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { from, of } from 'rxjs';
import { catchError, filter, map, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameDrawingImageService } from '../services/auto-rename-drawing-image.service';

import { Store } from '@ngrx/store';
import { SnapshotMode } from '../models/snapshot-mode.enum';

@Injectable()
export class AutoRenameEffects {
  constructor(
    private store: Store,
    private actions$: Actions,
    private autoRenameDrawingImageService: AutoRenameDrawingImageService
  ) {}

  drawingNameSnapshotCrop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.snapshotTaken),
      withLatestFrom(
        this.store.select(AutoRenameSelectors.getActiveSnapshotMode),
        this.store.select(AutoRenameSelectors.getDrawingImageUrl)
      ),
      filter(([_, activeSnapshotMode, __]) => activeSnapshotMode === SnapshotMode.DrawingName),
      switchMap(([action, _, drawingImageUrl]) =>
        from(this.autoRenameDrawingImageService.getCroppedImageDataURLs([action.coordinates], drawingImageUrl)).pipe(
          map((imageUrls) => {
            return AutoRenameActions.drawingNameSnapshotCropSuccess({
              imageUrl: imageUrls[0],
              coordinates: action.coordinates,
            });
          })
        )
      ),
      catchError(() => {
        return of(AutoRenameActions.drawingNameSnapshotCropFailure());
      })
    )
  );
}
