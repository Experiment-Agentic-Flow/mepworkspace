import { Inject, Injectable } from '@angular/core';
import { DocumentToConvert, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, NEVER, of } from 'rxjs';
import {
  catchError,
  concatMap,
  filter,
  map,
  mergeMap,
  sampleTime,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs/operators';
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
  editDrawingName,
  editDrawingNameError,
  editDrawingNameSuccess,
  editDrawingNumberText,
  editDrawingNumberTextError,
  editDrawingNumberTextSuccess,
  editDrawingOrder,
  editDrawingOrderError,
  editDrawingOrderSuccess,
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { DrawingsConfigService, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingsEffects implements OnInitEffects {
  constructor(
    @Inject(SHARED_ESTIMATING_DRAWINGS_CONFIG) private config,
    private drawingsConfigService: DrawingsConfigService,
    private actions$: Actions,
    private drawingFacade: DrawingsFacade,
    private drawingService: DrawingsService,
    private estimatesApi: EstimatesApi,
    private notificationsDotnetCoreService: NotificationsDotnetCoreService,
    private store: Store<any>,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private trimbleConversionPageReviewer: TrimbleConversionPageReviewer,
    private trimbleConversionService: TrimbleConversionService,
    private annotationsApi: AnnotationsApi,
    private drawingsFacade: DrawingsFacade
  ) {}

  loadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadDrawings, refreshDrawings),
      withLatestFrom(this.config.isNoDrawingRequired$),
      switchMap(([action, isNoDrawingRequired]) =>
        this.drawingService.getDrawingsForEstimate(action.estimateId).pipe(
          map((drawings) => {
            drawings = drawings.map((d) => {
              d.isDigitalDrawing = Boolean(d.imagePath || d.pngPath);
              return d;
            });
            if (isNoDrawingRequired) {
              drawings.push(<any>{
                id: action.estimateId,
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
            this.toastService.error(this.translocoService.translate('drawings.loadDrawings'));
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
        return this.drawingService.updateCustomerForDrawingsOfEstimate(estimateId).pipe(
          map(({ drawingsUpdatedCount }) => {
            return updateCustomerForDrawingsOfEstimateSuccess({
              estimateId,
              drawingsUpdatedCount,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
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
        return this.drawingService.saveDocumentToConvert(action.documentToConvert).pipe(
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

  deleteDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawing),
      concatMap((action) =>
        this.drawingService
          .deleteDrawing(action.drawingId)
          .pipe(map(() => deleteDrawingSuccess({ drawingId: action.drawingId })))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(deleteDrawingsError());
      })
    )
  );

  deleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawings),
      concatMap((action) =>
        this.drawingService
          .deleteDrawings(action.drawingIds)
          .pipe(map(() => deleteDrawingsSuccess({ drawingIds: action.drawingIds })))
      ),
      catchError(() => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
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

  editDrawingName$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingName),
      concatMap(({ drawingId, newName, oldName }) => {
        return this.drawingService.updateDrawingName(drawingId, newName).pipe(
          map(() => editDrawingNameSuccess()),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingName') + newName);
            return of(editDrawingNameError({ drawingId, oldName }));
          })
        );
      })
    )
  );

  editDrawingNumberText$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingNumberText),
      concatMap(({ drawingId, newNumberText, oldNumberText }) => {
        return this.drawingService.updateDrawingNumberText(drawingId, newNumberText).pipe(
          map(() => editDrawingNumberTextSuccess()),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('drawingsFeature.drawings.editDrawingNumberTextUpdateError', {
                numberText: newNumberText,
              })
            );
            return of(editDrawingNumberTextError({ drawingId, oldNumberText }));
          })
        );
      })
    )
  );

  editDrawingVersionText$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingVersionText),
      concatMap(({ drawingId, newVersionText, oldVersionText }) => {
        return this.drawingService.updateDrawingVersionText(drawingId, newVersionText).pipe(
          map(() => editDrawingVersionTextSuccess()),
          catchError(() => {
            this.toastService.error(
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
        return this.drawingService.updateDrawingAIScaleDetectionStatus(drawingId, status).pipe(
          map(() => setScaleDetectionVerifiedSuccess()),
          catchError(() => {
            this.toastService.error(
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
        return this.drawingService.getDrawingsWithAnnotations(action.estimateId).pipe(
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
        return this.drawingService.updateDrawingStatus(drawingId, newStatus).pipe(
          map(() => editDrawingStatusSuccess()),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('drawingsFeature.newDrawingList.editDrawingStatusError') + newStatus
            );
            return of(editDrawingStatusError({ drawingId, oldStatus }));
          })
        );
      })
    )
  );

  editDrawingOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingOrder),
      concatMap(({ id, newValue, oldValue }) => {
        return this.drawingService.updateDrawingOrder(id, newValue).pipe(
          map(() => editDrawingOrderSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingOrder'));
            return of(editDrawingOrderError({ id, oldValue }));
          })
        );
      })
    )
  );

  editDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingScale),
      concatMap(({ drawingId, newScale, oldScaleId }) => {
        return this.drawingService.updateDrawingFullScale(drawingId, newScale).pipe(
          map(() => editDrawingScaleSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingScale') + newScale.name);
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
        return this.drawingService.updateMultipleDrawingsFullScale(action.drawingIds, action.newScale).pipe(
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
        return this.drawingService.updateDrawingRotation(drawingId, newRotation).pipe(
          map(() => editDrawingRotationSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingRotation') + newRotation);
            return of(editDrawingRotationError({ drawingId, oldRotation }));
          })
        );
      })
    )
  );

  editDrawingMatrix$ = createEffect(() =>
    this.actions$.pipe(
      ofType(editDrawingMatrix),
      concatMap(({ drawingId, matrix }) => {
        return this.drawingService.updateDrawingMatrix(drawingId, matrix).pipe(
          map(() => editDrawingMatrixSuccess({ drawingId, matrix })),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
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
        return this.drawingService.updateDrawingFullScale(calibratedScale.drawingId, calibratedScale).pipe(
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
        return this.drawingService.saveLegend(drawingId, legend).pipe(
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
      switchMap(({ drawingId }) => {
        return this.drawingService.restoreDrawing(drawingId).pipe(
          map(() => {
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
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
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
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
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
        return this.drawingService.saveDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return saveDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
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
        return this.drawingService.patchDrawingOverlay(action.overlay, action.overlay.id).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return realignDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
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
        return this.drawingService.replaceDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return replaceDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(replaceDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  // this is similar to replaceDrawingOverlay$ but is for updating properties like color and transparencey, so no snackbar
  // on success, and the service just finds the overlay by id and updates it (writes over it)
  updateDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.updateDrawingOverlay(action.overlay).pipe(
          map((data) => {
            return updateDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(updateDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  saveAndSwapDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveAndSwapDrawingOverlay),
      withLatestFrom(this.drawingFacade.drawingOverlays$),
      concatMap((action) => {
        const overlayExists = action[1].some((overlay) => {
          return (
            overlay.initialDrawingId === action[0].overlay.revisedDrawingId ||
            overlay.revisedDrawingId === action[0].overlay.revisedDrawingId
          );
        });

        if (overlayExists) {
          return this.drawingService.deleteAllAssociatedOverlaysForDrawing(action[0].overlay.revisedDrawingId).pipe(
            switchMap(() => {
              return this.drawingService.saveDrawingOverlay(action[0].overlay);
            }),
            // TODO: why twice?
            switchMap(() => {
              return this.drawingService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return saveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(saveAndSwapDrawingOverlayError({ error }));
            })
          );
        } else {
          return this.drawingService.saveDrawingOverlay(action[0].overlay).pipe(
            switchMap(() => {
              return this.drawingService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return saveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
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
        return this.drawingService.getDrawingOverlays(action.estimateId).pipe(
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
        return this.drawingService.deleteDrawingOverlay(drawingOverlayId).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.deleteDrawingOverlaySuccess'));
            return deleteDrawingOverlaySuccess({ drawingOverlayId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.deleteDrawingOverlayError'));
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
        this.drawingFacade.selectedDrawing$,
        this.drawingFacade.currentDrawingsSelection$,
        this.drawingFacade.activeDrawingsFilesAndFolders$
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
        if (this.drawingsConfigService.handleScaleChange) {
          this.drawingsConfigService.handleScaleChange(newScale, drawing.id, drawing.estimateId, scaleMultiplier);
          return EMPTY;
        }
        this.drawingsFacade.editDrawingScale(drawing.id, newScale, drawing.scaleId);
        const isUpdateAnnotationValid =
          newScale?.scaleType !== ScaleType.NoScale &&
          drawing?.scale?.scaleType !== ScaleType.NoScale &&
          scaleMultiplier !== 1 &&
          scaleMultiplier !== Infinity;
        if (isUpdateAnnotationValid) {
          this.annotationsApi.updateAnnotationsScale(drawing.id, scaleMultiplier);

          // TO DO:
          // After TruEst_DEV_ScaleChange is deleted, the DrawingsEvents.scaleChanged action need to be removed.
          return of(DrawingsEvents.scaleChanged({ drawingId: drawing.id, scaleMultiplierRatio: scaleMultiplier }));
        } else {
          return EMPTY;
        }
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
