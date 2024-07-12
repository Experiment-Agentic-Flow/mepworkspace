import { Injectable } from '@angular/core';
import { DocumentToConvert, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { NEVER, of } from 'rxjs';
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

import { StateService } from '../application-services/state.service';
import { DrawingsService } from '../services/drawings.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import { TrimbleNotificationsService } from '../services/trimble-notifications.service';
import {
  BeginConversion,
  BeginConversionError,
  BeginConversionSuccess,
  CalibratedScaleSaved,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  CreateDrawingVersion,
  CreateDrawingVersionError,
  CreateDrawingVersionSuccess,
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawingOverlayError,
  DeleteDrawingOverlaySuccess,
  DeleteDrawingSuccess,
  DeleteDrawings,
  DeleteDrawingsError,
  DeleteDrawingsSuccess,
  DrawingCreated,
  DrawingEffectsInit,
  DrawingsLoadError,
  DrawingsLoaded,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingNameSuccess,
  EditDrawingOrder,
  EditDrawingOrderError,
  EditDrawingOrderSuccess,
  EditDrawingRotation,
  EditDrawingRotationError,
  EditDrawingRotationSuccess,
  EditDrawingScale,
  EditDrawingScaleError,
  EditDrawingScaleSuccess,
  EditDrawingStatus,
  EditDrawingStatusError,
  EditDrawingStatusSuccess,
  EditDrawingVersionText,
  EditDrawingVersionTextError,
  EditDrawingVersionTextSuccess,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleError,
  EditMultipleDrawingsScaleSuccess,
  GetDrawingOverlays,
  GetDrawingOverlaysError,
  GetDrawingOverlaysSuccess,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsError,
  GetDrawingsWithAnnotationsSuccess,
  LoadDrawings,
  LowPriorityRefreshDrawings,
  NextDrawing,
  NextDrawingSuccess,
  OrchestrateCopyAnnotationsToNewDrawing,
  OrchestrateCopyAnnotationsToNewDrawingError,
  OrchestrateCopyAnnotationsToNewDrawingSuccess,
  PreviousDrawing,
  PreviousDrawingSuccess,
  RefreshDrawings,
  RefreshDrawingsSuccess,
  ReplaceDrawingOverlay,
  ReplaceDrawingOverlayError,
  ReplaceDrawingOverlaySuccess,
  RestoreDrawing,
  RestoreDrawingError,
  RestoreDrawingSuccess,
  SaveAndSwapDrawingOverlay,
  SaveAndSwapDrawingOverlayError,
  SaveAndSwapDrawingOverlaySuccess,
  SaveCalibratedDrawingScale,
  SaveCalibratedDrawingScaleError,
  SaveDocumentToConvert,
  SaveDocumentToConvertError,
  SaveDrawingOverlay,
  SaveDrawingOverlayError,
  SaveDrawingOverlaySuccess,
  SaveLegend,
  SaveLegendError,
  SaveLegendSuccess,
  SelectDrawing,
  SetCurrentDrawingsSelection,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateError,
  UpdateCustomerForDrawingsOfEstimateSuccess,
  UpdateDrawingOverlay,
  UpdateDrawingOverlayError,
  UpdateDrawingOverlaySuccess,
} from './drawings.actions';
import { DrawingsFacade } from './drawings.facade';

@Injectable({
  providedIn: 'root',
})
export class DrawingsEffects implements OnInitEffects {
  constructor(
    private drawingService: DrawingsService,
    private actions$: Actions,
    private toastService: ToastService,
    private store: Store<any>,
    private translocoService: TranslocoService,
    private trimbleConversionService: TrimbleConversionService,
    private trimbleNotificationsService: TrimbleNotificationsService,
    private stateService: StateService,
    private drawingFacade: DrawingsFacade
  ) {}

  loadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadDrawings, RefreshDrawings),
      withLatestFrom(this.stateService.isNoDrawingRequired$),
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
            if (action.type === LoadDrawings.type) {
              return DrawingsLoaded({ drawings });
            } else {
              return RefreshDrawingsSuccess({ drawings });
            }
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.loadDrawings'));
            return of(DrawingsLoadError({ error }));
          })
        )
      )
    )
  );

  lowPriorityLoadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LowPriorityRefreshDrawings),
      sampleTime(4000),
      switchMap((action) => {
        return of(RefreshDrawings({ estimateId: action.estimateId }));
      })
    )
  );

  updateCustomerForDrawingsOfEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UpdateCustomerForDrawingsOfEstimate),
      switchMap(({ estimateId }) => {
        return this.drawingService.updateCustomerForDrawingsOfEstimate(estimateId).pipe(
          map(({ drawingsUpdatedCount }) => {
            return UpdateCustomerForDrawingsOfEstimateSuccess({
              estimateId,
              drawingsUpdatedCount,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(UpdateCustomerForDrawingsOfEstimateError({ error, estimateId }));
          })
        );
      })
    )
  );

  saveDocumentToConvert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SaveDocumentToConvert),
      mergeMap((action: { fileName: string; documentToConvert: DocumentToConvert }) => {
        return this.drawingService.saveDocumentToConvert(action.documentToConvert).pipe(
          map(() => {
            return BeginConversion({
              originalFileName: action.fileName,
              estimateId: action.documentToConvert.estimateId,
              drawingId: action.documentToConvert.documentId,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(
              SaveDocumentToConvertError({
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
      ofType(BeginConversion),
      mergeMap(({ originalFileName, estimateId, drawingId }) => {
        return this.trimbleConversionService.begin(drawingId, estimateId, originalFileName).pipe(
          map(() => {
            return BeginConversionSuccess({ drawingId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(BeginConversionError({ error, drawingId }));
          })
        );
      })
    )
  );

  drawingCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCreated),
      withLatestFrom(this.stateService.selectedEstimateId$),
      mergeMap(([action, selectedEstimateId]) => {
        const result: (ReturnType<typeof LowPriorityRefreshDrawings> | ReturnType<typeof ConvertDrawingSuccess>)[] = [];
        if (selectedEstimateId === action.estimateId) {
          result.push(LowPriorityRefreshDrawings({ estimateId: action.estimateId }));
        }
        if (action.isFileConverted) {
          result.push(ConvertDrawingSuccess({ convertId: null }));
        }
        return result;
      })
    )
  );

  convertDrawingError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ConvertDrawingError),
        tap((action) => {
          this.toastService.error(this.translocoService.translate('drawings.convertDrawing') + action.filename);
        })
      ),
    { dispatch: false }
  );

  deleteDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeleteDrawing),
      concatMap((action) =>
        this.drawingService
          .deleteDrawing(action.drawingId)
          .pipe(map(() => DeleteDrawingSuccess({ drawingId: action.drawingId })))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(DeleteDrawingsError());
      })
    )
  );

  deleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeleteDrawings),
      concatMap((action) =>
        this.drawingService
          .deleteDrawings(action.drawingIds)
          .pipe(map(() => DeleteDrawingsSuccess({ drawingIds: action.drawingIds })))
      ),
      catchError(() => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(DeleteDrawingsError());
      })
    )
  );

  /**
   * Because of previous-version drawings, a delete can cause changes to other drawings.  So should load drawings after
   * a delete. But there are others listening for for DeleteDrawingsSuccess and DeleteDrawingSuccess so continue to
   * produce those.
   */
  loadAfterDeleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeleteDrawingSuccess, DeleteDrawingsSuccess, DeleteDrawingsError),
      withLatestFrom(this.stateService.selectedEstimateId$),
      map(([_action, selectedEstimateId]) => LoadDrawings({ estimateId: selectedEstimateId }))
    )
  );

  editDrawingName$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingName),
      concatMap(({ drawingId, newName, oldName }) => {
        return this.drawingService.updateDrawingName(drawingId, newName).pipe(
          map(() => EditDrawingNameSuccess()),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingName') + newName);
            return of(EditDrawingNameError({ drawingId, oldName }));
          })
        );
      })
    )
  );

  editDrawingVersionText$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingVersionText),
      concatMap(({ drawingId, newVersionText, oldVersionText }) => {
        return this.drawingService.updateDrawingVersionText(drawingId, newVersionText).pipe(
          map(() => EditDrawingVersionTextSuccess()),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('drawings.editDrawingVersionTextUpdateError', {
                versionText: newVersionText,
              })
            );
            return of(EditDrawingVersionTextError({ drawingId, oldVersionText }));
          })
        );
      })
    )
  );

  createDrawingVersion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CreateDrawingVersion),
      withLatestFrom(this.stateService.selectedEstimateId$),
      concatMap(([{ originalDrawingId, revisedDrawingId, revisedDrawingMatrix }, selectedEstimateId]) => {
        return this.drawingService.createDrawingVersion(originalDrawingId, revisedDrawingId, revisedDrawingMatrix).pipe(
          map(() => {
            this.store.dispatch(LoadDrawings({ estimateId: selectedEstimateId }));
            return CreateDrawingVersionSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(CreateDrawingVersionError());
          })
        );
      })
    )
  );

  getDrawingsWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GetDrawingsWithAnnotations),
      concatMap((action) => {
        return this.drawingService.getDrawingsWithAnnotations(action.estimateId).pipe(
          map((drawingIds: string[]) => {
            return GetDrawingsWithAnnotationsSuccess({ drawingIds });
          }),
          catchError((_) => {
            return of(GetDrawingsWithAnnotationsError());
          })
        );
      })
    )
  );

  orchestrateCopyAnnotationsToNewDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrateCopyAnnotationsToNewDrawing),
      concatMap((action) => {
        return this.drawingService
          .orchestrateCopyAnnotationsToNewDrawing(action.originalDrawingId, action.revisedDrawingId, action.matrix)
          .pipe(
            map(() => {
              return OrchestrateCopyAnnotationsToNewDrawingSuccess();
            }),
            catchError(() => {
              return of(OrchestrateCopyAnnotationsToNewDrawingError());
            })
          );
      })
    )
  );

  editDrawingStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingStatus),
      concatMap(({ drawingId, newStatus, oldStatus }) => {
        return this.drawingService.updateDrawingStatus(drawingId, newStatus).pipe(
          map(() => EditDrawingStatusSuccess()),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('drawingsFeature.newDrawingList.editDrawingStatusError') + newStatus
            );
            return of(EditDrawingStatusError({ drawingId, oldStatus }));
          })
        );
      })
    )
  );

  editDrawingOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingOrder),
      concatMap(({ id, newValue, oldValue }) => {
        return this.drawingService.updateDrawingOrder(id, newValue).pipe(
          map(() => EditDrawingOrderSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingOrder'));
            return of(EditDrawingOrderError({ id, oldValue }));
          })
        );
      })
    )
  );

  editDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingScale),
      concatMap(({ drawingId, newScale, oldScaleId }) => {
        return this.drawingService.updateDrawingFullScale(drawingId, newScale).pipe(
          map(() => EditDrawingScaleSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingScale') + newScale.name);
            return of(EditDrawingScaleError({ drawingId, oldScaleId }));
          })
        );
      })
    )
  );

  editMultipleDrawingsScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditMultipleDrawingsScale),
      concatMap((action) => {
        return this.drawingService.updateMultipleDrawingsFullScale(action.drawingIds, action.newScale).pipe(
          map(() => EditMultipleDrawingsScaleSuccess()),
          catchError((_) => of(EditMultipleDrawingsScaleError()))
        );
      })
    )
  );

  editDrawingRotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EditDrawingRotation),
      concatMap(({ drawingId, newRotation, oldRotation }) => {
        return this.drawingService.updateDrawingRotation(drawingId, newRotation).pipe(
          map(() => EditDrawingRotationSuccess()),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingRotation') + newRotation);
            return of(EditDrawingRotationError({ drawingId, oldRotation }));
          })
        );
      })
    )
  );

  saveCalibratedDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SaveCalibratedDrawingScale),
      concatMap(({ calibratedScale }) => {
        return this.drawingService.updateDrawingFullScale(calibratedScale.drawingId, calibratedScale).pipe(
          map(() => CalibratedScaleSaved({ calibratedScale })),
          catchError((error) => of(SaveCalibratedDrawingScaleError({ error: error })))
        );
      })
    )
  );

  saveLegend$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SaveLegend),
      switchMap(({ drawingId, legend }) => {
        return this.drawingService.saveLegend(drawingId, legend).pipe(
          map(() => {
            return SaveLegendSuccess({ drawingId, legend });
          }),
          catchError((error) => {
            return of(SaveLegendError({ error, drawingId, legend }));
          })
        );
      })
    )
  );

  restoreDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RestoreDrawing),
      switchMap(({ drawingId }) => {
        return this.drawingService.restoreDrawing(drawingId).pipe(
          map(() => {
            return RestoreDrawingSuccess({ drawingId });
          }),
          catchError((error) => {
            return of(RestoreDrawingError({ error, drawingId }));
          })
        );
      })
    )
  );

  restoreDrawingSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RestoreDrawingSuccess),
      withLatestFrom(this.stateService.selectedEstimateId$),
      map(([_action, selectedEstimateId]) => {
        return RefreshDrawings({ estimateId: selectedEstimateId });
      })
    )
  );

  nextDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NextDrawing),
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        const nextDrawingId = drawingIndex == drawings.length - 1 ? drawings[0].id : drawings[drawingIndex + 1].id;
        return of(NextDrawingSuccess({ drawingId: nextDrawingId }));
      })
    )
  );

  previousDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PreviousDrawing),
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        if (drawingIndex == -1) {
          const firstDrawingId = drawings[0].id;
          return of(PreviousDrawingSuccess({ drawingId: firstDrawingId }));
        }

        const previousDrawingId = drawingIndex == 0 ? drawings[drawings.length - 1].id : drawings[drawingIndex - 1].id;
        return of(PreviousDrawingSuccess({ drawingId: previousDrawingId }));
      })
    )
  );

  saveDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SaveDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.saveDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return SaveDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(SaveDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  replaceDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReplaceDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.replaceDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return ReplaceDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(ReplaceDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  // this is similar to replaceDrawingOverlay$ but is for updating properties like color and transparencey, so no snackbar
  // on success, and the service just finds the overlay by id and updates it (writes over it)
  updateDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UpdateDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.updateDrawingOverlay(action.overlay).pipe(
          map((data) => {
            return UpdateDrawingOverlaySuccess({ overlay: data });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(UpdateDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  saveAndSwapDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SaveAndSwapDrawingOverlay),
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
              return SaveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(SaveAndSwapDrawingOverlayError({ error }));
            })
          );
        } else {
          return this.drawingService.saveDrawingOverlay(action[0].overlay).pipe(
            switchMap(() => {
              return this.drawingService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return SaveAndSwapDrawingOverlaySuccess({ overlays: data });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(SaveAndSwapDrawingOverlayError({ error }));
            })
          );
        }
      })
    )
  );

  getDrawingOverlays$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GetDrawingOverlays),
      switchMap((action) => {
        return this.drawingService.getDrawingOverlays(action.estimateId).pipe(
          map((data) => {
            return GetDrawingOverlaysSuccess({ overlays: data });
          }),
          catchError((error) => {
            return of(GetDrawingOverlaysError({ error }));
          })
        );
      })
    )
  );

  deleteDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeleteDrawingOverlay),
      switchMap(({ drawingOverlayId }) => {
        return this.drawingService.deleteDrawingOverlay(drawingOverlayId).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.deleteDrawingOverlaySuccess'));
            return DeleteDrawingOverlaySuccess({ drawingOverlayId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.deleteDrawingOverlayError'));
            return of(DeleteDrawingOverlayError({ error }));
          })
        );
      })
    )
  );

  changeSelectedFolderWhenSelectedDrawingIsChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SelectDrawing),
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
            SetCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } })
          );
        }

        const drawingFile = drawingsFilesAndFolders.find((x) => x.id === selectedDrawing.connectFileId);
        const drawingParentFolder = drawingsFilesAndFolders.find((x) => x.id === drawingFile.parentId);
        const newCurrentDrawingsSelectionValue = drawingParentFolder
          ? { type: DrawingsSelectionOptions.folder, id: drawingParentFolder.id, name: drawingParentFolder.name }
          : { type: DrawingsSelectionOptions.unmanaged as const };

        return of(SetCurrentDrawingsSelection({ currentDrawingsSelection: newCurrentDrawingsSelectionValue }));
      })
    )
  );

  ngrxOnInitEffects() {
    this.trimbleNotificationsService.startConnection();
    this.trimbleNotificationsService.drawingCreated$.subscribe((args) => {
      this.store.dispatch(
        DrawingCreated({
          drawingId: args.drawingId,
          estimateId: args.estimateId,
          isFileConverted: args.isFileConverted,
        })
      );
    });
    this.trimbleNotificationsService.conversionError$.subscribe((args) => {
      this.store.dispatch(ConvertDrawingError({ error: '', convertId: args.drawingId, filename: '' }));
    });

    return DrawingEffectsInit();
  }
}
