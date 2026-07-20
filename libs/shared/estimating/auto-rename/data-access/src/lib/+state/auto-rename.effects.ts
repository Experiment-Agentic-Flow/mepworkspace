import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { forkJoin, from, of, race } from 'rxjs';
import { catchError, delay, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { ImageTextExtractionStatus, SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameDrawingImageService } from '../services/auto-rename-drawing-image.service';
import { AutoRenameService } from '../services/auto-rename.service';
import { NameFormatterService } from '../services/name-formatter.service';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { BatchService } from '../services/batch.service';

@Injectable()
export class AutoRenameEffects {
  private readonly DELAY_VERIFY_IMAGE_TEXT_EXTRACTION_EXECUTION_STATUS = 5000;

  constructor(
    private actions$: Actions,
    private autoRenameDrawingImageService: AutoRenameDrawingImageService,
    private autoRenameService: AutoRenameService,
    private drawingsFacade: DrawingsFacade,
    private nameFormatterService: NameFormatterService,
    private batchService: BatchService,
    private store: Store
  ) {}

  drawingNameSnapshotCrop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.snapshotTaken),
      withLatestFrom(
        this.store.select(AutoRenameSelectors.getActiveSnapshotMode),
        this.store.select(AutoRenameSelectors.getActiveDrawingImage),
        this.store.select(AutoRenameSelectors.getSheetNumberSnapshotImageUrl)
      ),
      filter(([_, activeSnapshotMode, __, ___]) => activeSnapshotMode === SnapshotMode.DrawingName),
      switchMap(([action, _, activeDrawingImage, sheetNumberSnapshotImageUrl]) =>
        from(
          this.autoRenameDrawingImageService.getCroppedImageDataURLs([action.coordinates], activeDrawingImage.imageUrl)
        ).pipe(
          mergeMap((imageUrls) => {
            const emits: any[] = [
              AutoRenameActions.drawingNameSnapshotCropSuccess({
                imageUrl: imageUrls[0],
                coordinates: action.coordinates,
              }),
            ];

            if (!sheetNumberSnapshotImageUrl) {
              emits.push(AutoRenameActions.sheetNumberSnapshotAreaSelected());
            }

            return emits;
          }),
          catchError(() => {
            return of(AutoRenameActions.drawingNameSnapshotCropFailure());
          })
        )
      )
    )
  );

  drawingsSelectionContinueClicked$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.drawingsSelectionContinueClicked),
      map(() => AutoRenameActions.imageTextExtractionStarted())
    )
  );

  batchImageTextExtraction$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutoRenameActions.drawingsSelectionContinueClicked),
        withLatestFrom(this.store.select(AutoRenameSelectors.getSelectedDrawingImages)),
        switchMap(([_, selectedDrawingImages]) =>
          forkJoin(
            this.batchService.splitAndDispatchRequests(selectedDrawingImages, undefined, (batch, totalBatches) => {
              return this.store.dispatch(AutoRenameActions.imageTextExtraction({ drawings: batch, totalBatches }));
            })
          )
        )
      ),
    { dispatch: false }
  );

  imageTextExtraction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.imageTextExtraction),
      withLatestFrom(
        this.store.select(AutoRenameSelectors.getDrawingNameSnapshotCoordinates),
        this.store.select(AutoRenameSelectors.getSheetNumberSnapshotCoordinates)
      ),
      mergeMap(([action, drawingNameSnapshotCoordinates, sheetNumberSnapshotCoordinates]) =>
        race(
          this.imageTextExtractionCancel$,
          this.autoRenameService
            .imageTextExtraction(action.drawings, drawingNameSnapshotCoordinates, sheetNumberSnapshotCoordinates)
            .pipe(
              map((response) => AutoRenameActions.verifyImageTextExtractionStatus({ response })),
              catchError(() => {
                return of(AutoRenameActions.imageTextExtractionFailure());
              })
            )
        )
      )
    )
  );

  progressIndicator$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.imageTextExtractionSuccess, AutoRenameActions.imageTextExtractionFailure),
      withLatestFrom(this.store.select(AutoRenameSelectors.getProgressIndicator)),
      filter(([_, progressIndicator]) => progressIndicator === 100),
      map(() => AutoRenameActions.drawingsSelectionContinueFinished())
    )
  );

  imageTextExtractionCancel$ = this.actions$.pipe(
    ofType(AutoRenameActions.drawingsSelectionCancelClicked, AutoRenameActions.autoRenameContainerDestroyed),
    map(() => AutoRenameActions.imageTextExtractionCancelled())
  );

  renameDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.drawingsRenameReviewContinueClicked),
      withLatestFrom(this.store.select(AutoRenameSelectors.getSelectedRenameDrawings)),
      switchMap(([_, renameDrawings]) => {
        return race(
          this.renameDrawingsCancel$,
          this.autoRenameService.renameDrawings(renameDrawings).pipe(
            map((result) => {
              return result ? AutoRenameActions.renameDrawingsSuccess() : AutoRenameActions.renameDrawingsFailure();
            }),
            catchError(() => {
              return of(AutoRenameActions.renameDrawingsFailure());
            })
          )
        );
      })
    )
  );

  renameDrawingsCancel$ = this.actions$.pipe(
    ofType(AutoRenameActions.autoRenameContainerDestroyed, AutoRenameActions.drawingsRenameReviewCancelled),
    map(() => AutoRenameActions.renameDrawingsCancelled())
  );

  sheetNumberSnapshotCrop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.snapshotTaken),
      withLatestFrom(
        this.store.select(AutoRenameSelectors.getActiveSnapshotMode),
        this.store.select(AutoRenameSelectors.getActiveDrawingImage)
      ),
      filter(([_, activeSnapshotMode, __]) => activeSnapshotMode === SnapshotMode.SheetNumber),
      switchMap(([action, _, activeDrawingImage]) =>
        from(
          this.autoRenameDrawingImageService.getCroppedImageDataURLs([action.coordinates], activeDrawingImage.imageUrl)
        ).pipe(
          map((imageUrls) => {
            return AutoRenameActions.sheetNumberSnapshotCropSuccess({
              imageUrl: imageUrls[0],
              coordinates: action.coordinates,
            });
          }),
          catchError(() => {
            return of(AutoRenameActions.sheetNumberSnapshotCropFailure());
          })
        )
      )
    )
  );

  verifyImageTextExtractionStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.verifyImageTextExtractionStatus),
      mergeMap((action) => {
        switch (action.response.status) {
          case ImageTextExtractionStatus.FAILED:
            return of(AutoRenameActions.imageTextExtractionFailure());
          case ImageTextExtractionStatus.FINISHED:
            return of(
              AutoRenameActions.imageTextExtractionSuccess({ imageTextExtractionResult: action.response.data })
            );
          case ImageTextExtractionStatus.PROCESSING:
            return race(
              this.imageTextExtractionCancel$,
              of(action.response).pipe(
                delay(this.DELAY_VERIFY_IMAGE_TEXT_EXTRACTION_EXECUTION_STATUS),
                mergeMap(() =>
                  this.autoRenameService.verifyImageTextExtractionStatus(action.response.id).pipe(
                    map((response) => AutoRenameActions.verifyImageTextExtractionStatus({ response })),
                    catchError(() => {
                      return of(AutoRenameActions.imageTextExtractionFailure());
                    })
                  )
                )
              )
            );
        }
      })
    )
  );

  drawingsSelectionContinueFinished$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutoRenameActions.drawingsSelectionContinueFinished),
      withLatestFrom(
        this.store.select(AutoRenameSelectors.getExtractedDrawings),
        this.drawingsFacade.allActiveAndInactiveDrawings$
      ),
      mergeMap(([_, extractedDrawings, drawings]) => {
        return of(
          AutoRenameActions.imageTextExtractionFinished({
            autoRenameResult: this.nameFormatterService.formatOCRDrawingsResults(extractedDrawings, drawings),
          })
        );
      })
    )
  );
}
