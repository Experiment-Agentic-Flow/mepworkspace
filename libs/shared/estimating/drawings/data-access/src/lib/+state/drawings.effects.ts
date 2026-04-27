import { Injectable, inject } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsConfigService, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { DocumentToConvert, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, NEVER, of } from 'rxjs';
import { catchError, concatMap, delay, filter, map, mergeMap, sampleTime, switchMap, withLatestFrom } from 'rxjs/operators';
import { DrawingsService } from '../services/drawings.service';
import { NotificationsDotnetCoreService } from '../services/notifications-dotnet-core.service';
import { TrimbleConversionPageReviewer } from '../services/trimble-conversion.page-reviewer';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  beginConversion,
  beginConversionError,
  beginConversionSuccess,
  calibratedScaleSaved,
  convertDrawingError,
  convertDrawingSuccess,
  deleteDrawing,
  deleteDrawingOverlay,
  deleteDrawingOverlayError,
  deleteDrawingOverlaySuccess,
  deleteDrawingSuccess,
  deleteDrawings,
  deleteDrawingsError,
  deleteDrawingsSuccess,
  drawingCreated,
  drawingEffectsInit,
  drawingsLoadError,
  drawingsLoaded,
  editDrawingMatrix,
  editDrawingMatrixError,
  editDrawingMatrixSuccess,
  editDrawingNameAndNumber,
  editDrawingNameAndNumberError,
  editDrawingNameAndNumberSuccess,
  editDrawingRotation,
  editDrawingRotationError,
  editDrawingRotationSuccess,
  editDrawingScale,
  editDrawingScaleError,
  editDrawingScaleSuccess,
  editDrawingStatus,
  editDrawingStatusError,
  editDrawingStatusSuccess,
  editDrawingVersionText,
  editDrawingVersionTextError,
  editDrawingVersionTextSuccess,
  editMultipleDrawingsScale,
  editMultipleDrawingsScaleError,
  editMultipleDrawingsScaleSuccess,
  getDrawingOverlays,
  getDrawingOverlaysError,
  getDrawingOverlaysSuccess,
  getDrawingsWithAnnotations,
  getDrawingsWithAnnotationsError,
  getDrawingsWithAnnotationsSuccess,
  loadDrawings,
  lowPriorityRefreshDrawings,
  nextDrawing,
  nextDrawingSuccess,
  patchDrawing,
  patchDrawingError,
  patchDrawingSuccess,
  previousDrawing,
  previousDrawingSuccess,
  realignDrawingOverlay,
  realignDrawingOverlayError,
  realignDrawingOverlaySuccess,
  refreshDrawings,
  refreshDrawingsSuccess,
  replaceDrawingOverlay,
  replaceDrawingOverlayError,
  replaceDrawingOverlaySuccess,
  restoreDrawing,
  restoreDrawingError,
  restoreDrawingSuccess,
  saveAndSwapDrawingOverlay,
  saveAndSwapDrawingOverlayError,
  saveAndSwapDrawingOverlaySuccess,
  saveCalibratedDrawingScale,
  saveCalibratedDrawingScaleError,
  saveDocumentToConvert,
  saveDocumentToConvertError,
  saveDrawingOverlay,
  saveDrawingOverlayError,
  saveDrawingOverlaySuccess,
  saveLegend,
  saveLegendError,
  saveLegendSuccess,
  scaleChange,
  selectDrawing,
  setCurrentDrawingsSelection,
  setScaleDetectionVerified,
  setScaleDetectionVerifiedError,
  setScaleDetectionVerifiedSuccess,
  updateCustomerForDrawingsOfEstimate,
  updateCustomerForDrawingsOfEstimateError,
  updateCustomerForDrawingsOfEstimateSuccess,
  updateDrawingOverlay,
  updateDrawingOverlayError,
  updateDrawingOverlaySuccess,
} from './drawings.actions';
import { DrawingsFacade } from './drawings.facade';

@Injectable({
  providedIn: 'root',
})
export class DrawingsEffects implements OnInitEffects {
  private config = inject(SHARED_ESTIMATING_DRAWINGS_CONFIG);
  private actions$ = inject(Actions);
  private annotationsApi = inject(AnnotationsApi);
  private drawingsConfigService = inject(DrawingsConfigService);
  private drawingsFacade = inject(DrawingsFacade);
  private drawingsService = inject(DrawingsService);
  private estimatesApi = inject(EstimatesApi);
  private logger = inject(Logger);
  private mepToastService = inject(MepToastService);
  private notificationsDotnetCoreService = inject(NotificationsDotnetCoreService);
  private store = inject(Store) as Store<any>;
  private translocoService = inject(TranslocoService);
  private trimbleConversionPageReviewer = inject(TrimbleConversionPageReviewer);
  private trimbleConversionService = inject(TrimbleConversionService);

  loadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadDrawings, refreshDrawings),
      withLatestFrom(this.config.isNoDrawingRequired$),
      switchMap(([action, isNoDrawingRequired]) =>
        this.drawingsService.getDrawingsForEstimate(action.estimateId).pipe(
          map((drawings) => {
            drawings = drawings.map((d) => {
              d.isDigitalDrawing = Boolean(d.imagePath || d.pngPath);
              return d;
            });
            if (isNoDrawingRequired) {
              drawings.push(<any>{
                id: null,
                estimateId: action.estimateId,
                name: this.translocoService.translate('ticksheet.noDrawing'),
                imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
                isDigitalDrawing: false,
                order: 1000000,
              });
            }
            if (action.type === loadDrawings.type) {
              return drawingsLoaded({ drawings });
            } else {
              return refreshDrawingsSuccess({ drawings });
            }
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.loadDrawings'));
            return of(drawingsLoadError({ error }));
          })
        )
      )
    )
  );

  lowPriorityLoadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(lowPriorityRefreshDrawings),
      sampleTime(4000),
      switchMap((action) => {
        return of(refreshDrawings({ estimateId: action.estimateId }));
      })
    )
  );

  updateCustomerForDrawingsOfEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateCustomerForDrawingsOfEstimate),
      switchMap(({ estimateId }) => {
        return this.drawingsService.updateCustomerForDrawingsOfEstimate(estimateId).pipe(
          map(({ drawingsUpdatedCount }) => {
            return updateCustomerForDrawingsOfEstimateSuccess({
              estimateId,
              drawingsUpdatedCount,
            });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(updateCustomerForDrawingsOfEstimateError({ error, estimateId }));
          })
        );
      })
    )
  );

  saveDocumentToConvert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveDocumentToConvert),
      mergeMap((action: { fileName: string; documentToConvert: DocumentToConvert }) => {
        return this.drawingsService.saveDocumentToConvert(action.documentToConvert).pipe(
          map(() => {
            return beginConversion({
              originalFileName: action.fileName,
              estimateId: action.documentToConvert.estimateId,
              drawingId: action.documentToConvert.documentId,
            });
          }),
          catchError((error) => {
            return of(
              saveDocumentToConvertError({
                error,
                fileName: action.fileName,
                estimateId: action.documentToConvert.estimateId,
                drawingId: action.documentToConvert.documentId,
              })
            );
          })
        );
      })
    )
  );

  beginConversion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(beginConversion),
      mergeMap(({ originalFileName, estimateId, drawingId }) => {
        return this.trimbleConversionService.begin(drawingId, estimateId, originalFileName).pipe(
          map(() => {
            return beginConversionSuccess({ drawingId });
          }),
          catchError((error) => {
            return of(beginConversionError({ error, drawingId }));
          })
        );
      })
    )
  );

  drawingCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(drawingCreated),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      mergeMap(([action, selectedEstimateId]) => {
        const result: (ReturnType<typeof lowPriorityRefreshDrawings> | ReturnType<typeof convertDrawingSuccess>)[] = [];
        if (selectedEstimateId === action.estimateId) {
          result.push(lowPriorityRefreshDrawings({ estimateId: action.estimateId }));
        }
        if (action.isFileConverted) {
          result.push(convertDrawingSuccess({ convertId: action.documentId }));
        }
        return result;
      })
    )
  );

  applyAutoRenamePrefixSuffix$ = createEffect(() =>
    this.actions$.pipe(
      ofType(drawingCreated),
      filter((action) => action.isFileConverted),
      switchMap((action) => {
        const prefix = this.drawingsFacade.autoRenamePrefix();
        const suffix = this.drawingsFacade.autoRenameSuffix();
        const isAutoRename = this.drawingsFacade.isAutoRenameEnabled();

        if (!isAutoRename || (prefix.length === 0 && suffix.length === 0)) {
          return EMPTY;
        }

        return this.drawingsService.getDrawingsForEstimate(action.estimateId).pipe(
          switchMap((drawings) => {
            const drawing = drawings.find((d) => d.id === action.drawingId);

            if (!drawing?.name) {
              return EMPTY;
            }

            const newName = prefix + drawing.name + suffix;

            return this.drawingsService.patchDrawing(action.drawingId, { name: newName }).pipe(
              map(() => lowPriorityRefreshDrawings({ estimateId: action.estimateId }))
            );
          })
        );
      })
    )
  );

  deleteDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawing),
      concatMap((action) =>
        this.drawingsService
          .deleteDrawing(action.drawingId)
          .pipe(map(() => deleteDrawingSuccess({ drawingId: action.drawingId })))
      ),
      catchError((err) => {
        this.mepToastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(deleteDrawingsError());
      })
    )
  );

  deleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawings),
      concatMap((action) =>
        this.drawingsService
          .deleteDrawings(action.drawingIds)
          .pipe(map(() => deleteDrawingsSuccess({ drawingIds: action.drawingIds })))
      ),
      catchError(() => {
        this.mepToastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(deleteDrawingsError());
      })
    )
  );

  /**
   * Because of previous-version drawings, a delete can cause changes to other drawings.  So should load drawings after
   * a delete. But there are others listening for for deleteDrawingsSuccess and deleteDrawingSuccess so continue to
   * produce those.
   */
  loadAfterDeleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawingSuccess, deleteDrawingsSuccess, deleteDrawingsError),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      map(([_action, selectedEstimateId]) => loadDrawings({ estimateId: selectedEstimateId }))
    )
  );

  editDrawingNameAndNumber$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingNameAndNumber),
      concatMap(({ drawingId, newName, oldName, newNumberText, oldNumberText }) => {
        return this.drawingsService.patchDrawing(drawingId, { name: newName, numberText: newNumberText || null }).pipe(
          map(() => editDrawingNameAndNumberSuccess({ drawingId, newName, newNumberText })),
          catchError((err) => {
            this.mepToastService.error(
              this.translocoService.translate('drawingsFeature.drawings.editDrawingNameAndNumberFailed')
            );
            return of(editDrawingNameAndNumberError({ drawingId, oldName, oldNumberText }));
          })
        );
      })
    )
  );

  editDrawingVersionText$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingVersionText),
      concatMap(({ drawingId, newVersionText, oldVersionText }) => {
        return this.drawingsService.patchDrawing(drawingId, { versionText: newVersionText }).pipe(
          map(() => editDrawingVersionTextSuccess()),
          catchError(() => {
            this.mepToastService.error(
              this.translocoService.translate('drawingsFeature.drawings.editDrawingVersionTextUpdateError', {
                versionText: newVersionText,
              })
            );
            return of(editDrawingVersionTextError({ drawingId, oldVersionText }));
          })
        );
      })
    )
  );

  updateDrawingAIScaleDetectionStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setScaleDetectionVerified),
      concatMap(({ drawingId, status }) => {
        return this.drawingsService.patchDrawing(drawingId, { isScaleDetectionVerified: status }).pipe(
          map(() => setScaleDetectionVerifiedSuccess()),
          catchError(() => {
            this.mepToastService.error(
              this.translocoService.translate('drawingsFeature.drawingAiScale.editDrawingAIScaleDetectionFailed')
            );
            return of(setScaleDetectionVerifiedError());
          })
        );
      })
    )
  );

  getDrawingsWithAnnotationsOnDrawingsLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(drawingsLoaded),
      map((action) => action.drawings[0]?.estimateId),
      filter((estimateId) => Boolean(estimateId)),
      switchMap((estimateId) => of(getDrawingsWithAnnotations({ estimateId })))
    )
  );

  getDrawingsWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(getDrawingsWithAnnotations),
      concatMap((action) => {
        return this.drawingsService.getDrawingsWithAnnotations(action.estimateId).pipe(
          map((drawingIds: string[]) => {
            return getDrawingsWithAnnotationsSuccess({ drawingIds });
          }),
          catchError((_) => {
            return of(getDrawingsWithAnnotationsError());
          })
        );
      })
    )
  );

  editDrawingStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingStatus),
      concatMap(({ drawingId, newStatus, oldStatus }) => {
        return this.drawingsService.patchDrawing(drawingId, { status: newStatus }).pipe(
          map(() => editDrawingStatusSuccess()),
          catchError(() => {
            this.mepToastService.error(
              this.translocoService.translate('drawingsFeature.newDrawingList.editDrawingStatusError') + newStatus
            );
            return of(editDrawingStatusError({ drawingId, oldStatus }));
          })
        );
      })
    )
  );

  editDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingScale),
      concatMap(({ drawingId, newScale, oldScaleId }) => {
        return this.drawingsService.updateDrawingFullScale(drawingId, newScale).pipe(
          map(() => editDrawingScaleSuccess()),
          catchError(() => {
            this.mepToastService.error(this.translocoService.translate('drawings.editDrawingScale') + newScale.name);
            return of(editDrawingScaleError({ drawingId, oldScaleId }));
          })
        );
      })
    )
  );

  editMultipleDrawingsScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editMultipleDrawingsScale),
      concatMap((action) => {
        return this.drawingsService.updateMultipleDrawingsFullScale(action.drawingIds, action.newScale).pipe(
          map(() => editMultipleDrawingsScaleSuccess()),
          catchError((_) => of(editMultipleDrawingsScaleError()))
        );
      })
    )
  );

  editDrawingRotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingRotation),
      concatMap(({ drawingId, newRotation, oldRotation }) => {
        return this.drawingsService.patchDrawing(drawingId, { rotation: newRotation }).pipe(
          map(() => editDrawingRotationSuccess()),
          catchError(() => {
            this.mepToastService.error(this.translocoService.translate('drawings.editDrawingRotation') + newRotation);
            return of(editDrawingRotationError({ drawingId, oldRotation }));
          })
        );
      })
    )
  );

  patchDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(patchDrawing),
      mergeMap(({ drawingId, patch }) => {
        return this.drawingsService.patchDrawing(drawingId, patch).pipe(
          map(() => patchDrawingSuccess()),
          catchError(() => {
            this.logger.error(`Failed to patch drawing ${drawingId}`);
            return of(patchDrawingError());
          })
        );
      })
    )
  );

  patchDrawingError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(patchDrawingError),
      filter(() => Boolean(this.drawingsFacade.allActiveDrawings()[0]?.estimateId)),
      map(() => refreshDrawings({ estimateId: this.drawingsFacade.allActiveDrawings()[0].estimateId }))
    )
  );

  editDrawingMatrix$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingMatrix),
      concatMap(({ drawingId, matrix }) => {
        return this.drawingsService.patchDrawing(drawingId, { transformMatrix: matrix }).pipe(
          map(() => editDrawingMatrixSuccess({ drawingId, matrix })),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(editDrawingMatrixError({ error: error }));
          })
        );
      })
    )
  );

  saveCalibratedDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveCalibratedDrawingScale),
      concatMap(({ calibratedScale }) => {
        return this.drawingsService.updateDrawingFullScale(calibratedScale.drawingId, calibratedScale).pipe(
          map(() => calibratedScaleSaved({ calibratedScale })),
          catchError((error) => of(saveCalibratedDrawingScaleError({ error: error })))
        );
      })
    )
  );

  saveLegend$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveLegend),
      switchMap(({ drawingId, legend }) => {
        return this.drawingsService.patchDrawing(drawingId, { legend }).pipe(
          map(() => {
            return saveLegendSuccess({ drawingId, legend });
          }),
          catchError((error) => {
            return of(saveLegendError({ error, drawingId, legend }));
          })
        );
      })
    )
  );

  restoreDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(restoreDrawing),
      switchMap(({ drawingId, warningMessage }) => {
        return this.drawingsService.restoreDrawing(drawingId).pipe(
          map(() => {
            if (warningMessage) {
              this.mepToastService.warning(warningMessage);
            }

            return restoreDrawingSuccess({ drawingId });
          }),
          catchError((error) => {
            return of(restoreDrawingError({ error, drawingId }));
          })
        );
      })
    )
  );

  restoreDrawingSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(restoreDrawingSuccess),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      map(([_action, selectedEstimateId]) => {
        return refreshDrawings({ estimateId: selectedEstimateId });
      })
    )
  );

  nextDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(nextDrawing),
      withLatestFrom(this.drawingsFacade.currentActiveDrawings$, this.drawingsFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        const nextDrawingId = drawingIndex == drawings.length - 1 ? drawings[0].id : drawings[drawingIndex + 1].id;
        return of(nextDrawingSuccess({ drawingId: nextDrawingId }));
      })
    )
  );

  previousDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(previousDrawing),
      withLatestFrom(this.drawingsFacade.currentActiveDrawings$, this.drawingsFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        if (drawingIndex == -1) {
          const firstDrawingId = drawings[0].id;
          return of(previousDrawingSuccess({ drawingId: firstDrawingId }));
        }

        const previousDrawingId = drawingIndex == 0 ? drawings[drawings.length - 1].id : drawings[drawingIndex - 1].id;
        return of(previousDrawingSuccess({ drawingId: previousDrawingId }));
      })
    )
  );

  saveDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveDrawingOverlay),
      switchMap((action) => {
        return this.drawingsService.saveDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.mepToastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return saveDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(saveDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  realignDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(realignDrawingOverlay),
      switchMap((action) => {
        return this.drawingsService.patchDrawingOverlay(action.overlay, action.overlay.id).pipe(
          map((data) => {
            this.mepToastService.success(this.translocoService.translate('drawingsDataAccess.effects.realignDrawingOverlaySuccess'));
            return realignDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(realignDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  replaceDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(replaceDrawingOverlay),
      switchMap((action) => {
        return this.drawingsService.replaceDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.mepToastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return replaceDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(replaceDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  // this is similar to replaceDrawingOverlay$ but is for updating properties like color and transparency, so no snackbar
  // on success, and the service just finds the overlay by id and updates it (writes over it)
  updateDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateDrawingOverlay),
      switchMap((action) => {
        return this.drawingsService.updateDrawingOverlay(action.overlay).pipe(
          map((data) => {
            return updateDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(updateDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  saveAndSwapDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveAndSwapDrawingOverlay),
      withLatestFrom(this.drawingsFacade.drawingOverlays$),
      concatMap((action) => {
        const overlayExists = action[1].some((overlay) => {
          return (
            overlay.initialDrawingId === action[0].overlay.revisedDrawingId ||
            overlay.revisedDrawingId === action[0].overlay.revisedDrawingId
          );
        });

        if (overlayExists) {
          return this.drawingsService.deleteAllAssociatedOverlaysForDrawing(action[0].overlay.revisedDrawingId).pipe(
            switchMap(() => {
              return this.drawingsService.saveDrawingOverlay(action[0].overlay);
            }),
            // TODO: why twice?
            switchMap(() => {
              return this.drawingsService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.mepToastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return saveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(saveAndSwapDrawingOverlayError({ error }));
            })
          );
        } else {
          return this.drawingsService.saveDrawingOverlay(action[0].overlay).pipe(
            switchMap(() => {
              return this.drawingsService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.mepToastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return saveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.mepToastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(saveAndSwapDrawingOverlayError({ error }));
            })
          );
        }
      })
    )
  );

  getDrawingOverlays$ = createEffect(() =>
    this.actions$.pipe(
      ofType(getDrawingOverlays),
      switchMap((action) => {
        return this.drawingsService.getDrawingOverlays(action.estimateId).pipe(
          map((data) => {
            return getDrawingOverlaysSuccess({ overlays: data });
          }),
          catchError((error) => {
            return of(getDrawingOverlaysError({ error }));
          })
        );
      })
    )
  );

  deleteDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawingOverlay),
      switchMap(({ drawingOverlayId }) => {
        return this.drawingsService.deleteDrawingOverlay(drawingOverlayId).pipe(
          map((data) => {
            this.mepToastService.success(this.translocoService.translate('drawings.deleteDrawingOverlaySuccess'));
            return deleteDrawingOverlaySuccess({ drawingOverlayId });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('drawings.deleteDrawingOverlayError'));
            return of(deleteDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  changeSelectedFolderWhenSelectedDrawingIsChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(selectDrawing),
      withLatestFrom(
        this.drawingsFacade.selectedDrawing$,
        this.drawingsFacade.currentDrawingsSelection$,
        this.drawingsFacade.activeDrawingsFilesAndFolders$
      ),
      switchMap(([, selectedDrawing, currentDrawingsSelection, drawingsFilesAndFolders]) => {
        if (currentDrawingsSelection.type === DrawingsSelectionOptions.all) {
          return NEVER;
        }

        if (!selectedDrawing?.connectFileId) {
          return of(
            setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } })
          );
        }

        const drawingFile = drawingsFilesAndFolders.find((x) => x.id === selectedDrawing.connectFileId);
        const drawingParentFolder = drawingsFilesAndFolders.find((x) => x.id === drawingFile.parentId);
        const newCurrentDrawingsSelectionValue = drawingParentFolder
          ? { type: DrawingsSelectionOptions.folder, id: drawingParentFolder.id, name: drawingParentFolder.name }
          : { type: DrawingsSelectionOptions.unmanaged as const };

        return of(setCurrentDrawingsSelection({ currentDrawingsSelection: newCurrentDrawingsSelectionValue }));
      })
    )
  );

  scaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(scaleChange),
      mergeMap((action) => {
        const { newScale, drawing, scaleMultiplier } = action;
        if (!newScale || !drawing) {
          return EMPTY;
        }

        if (this.drawingsConfigService.delegateScaleChangeHandling) {
          return of(
            DrawingsEvents.externalScaleChangeRequested({ newScale, drawing, scaleMultiplierRatio: scaleMultiplier })
          );
        }

        this.drawingsFacade.editDrawingScale(drawing.id, newScale, drawing.scaleId);
        const isUpdateAnnotationValid =
          newScale?.scaleType !== ScaleType.NoScale &&
          drawing?.scale?.scaleType !== ScaleType.NoScale &&
          scaleMultiplier !== 1 &&
          scaleMultiplier !== Infinity;
        if (isUpdateAnnotationValid) {
          this.annotationsApi.updateAnnotationsScale(drawing.id, scaleMultiplier);
        }
        return EMPTY;
      })
    )
  );

  ngrxOnInitEffects() {
    if (!window['stateOptions']?.isDetached) {
      this.notificationsDotnetCoreService.startConnection();
      this.notificationsDotnetCoreService.drawingCreated$.subscribe((args) => {
        this.store.dispatch(
          drawingCreated({
            documentId: args.documentId,
            drawingId: args.drawingId,
            estimateId: args.estimateId,
            isFileConverted: args.isFileConverted,
          })
        );
      });

      this.notificationsDotnetCoreService.conversionError$.subscribe((args) => {
        this.store.dispatch(convertDrawingError({ error: '', convertId: args.drawingId, filename: '' }));
      });

      this.notificationsDotnetCoreService.drawingDetectedScaleSet$
        .pipe(withLatestFrom(this.estimatesApi.selectedEstimateId$))
        .subscribe(([args, selectedEstimateId]) => {
          if (selectedEstimateId === args.estimateId) {
            // refresh drawings - don't implemented refresh drawing because it is possible to received multiple drawingDetectedScaleSet events
            // it is more reasonable to call the server at 4 seconds intervals, than to call the server every time when the event is received (e.g. 100 times in 1 second)
            this.store.dispatch(lowPriorityRefreshDrawings({ estimateId: args.estimateId }));
          }
        });

      this.notificationsDotnetCoreService.conversionNewPageToReview$.subscribe(() => {
        this.trimbleConversionPageReviewer.handlePagesToReview();
      });

      // initial check for pages to review that were created when the user was not listening to notifications
      this.trimbleConversionPageReviewer.handlePagesToReview();
    }

    return drawingEffectsInit();
  }
}
