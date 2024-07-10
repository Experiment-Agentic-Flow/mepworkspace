import { Injectable } from '@angular/core';
import { DocumentToConvert, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { NEVER, of } from 'rxjs';
import {
  catchError,
  concatMap,
  filter,
  map,
  mapTo,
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
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawingOverlayError,
  DeleteDrawingOverlaySuccess,
  DeleteDrawings,
  DeleteDrawingsError,
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DrawingCreated,
  DrawingsActionTypes,
  DrawingsLoaded,
  DrawingsLoadError,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingNameSuccess,
  EditDrawingVersionText,
  EditDrawingVersionTextError,
  EditDrawingVersionTextSuccess,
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
  SaveDocumentToConvertError,
  SaveDrawingOverlay,
  SaveDrawingOverlayError,
  SaveDrawingOverlaySuccess,
  RealignDrawingOverlay,
  RealignDrawingOverlayError,
  RealignDrawingOverlaySuccess,
  SaveLegend,
  SaveLegendError,
  SaveLegendSuccess,
  SetCurrentDrawingsSelection,
  SwapDrawings,
  SwapDrawingsError,
  SwapDrawingsSuccess,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateError,
  UpdateCustomerForDrawingsOfEstimateSuccess,
  UpdateDrawingOverlay,
  UpdateDrawingOverlayError,
  UpdateDrawingOverlaySuccess,
  OrchestrateCopyAnnotationsToNewDrawing,
  OrchestrateCopyAnnotationsToNewDrawingSuccess,
  OrchestrateCopyAnnotationsToNewDrawingError,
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
      ofType<LoadDrawings | RefreshDrawings>(DrawingsActionTypes.LoadDrawings, DrawingsActionTypes.RefreshDrawings),
      withLatestFrom(this.stateService.isNoDrawingRequired$),
      switchMap(([action, isNoDrawingRequired]) =>
        this.drawingService.getDrawingsForEstimate(action.estimateId).pipe(
          map((data) => {
            data = data.map((d) => {
              d.isDigitalDrawing = Boolean(d.imagePath || d.pngPath);
              return d;
            });
            if (isNoDrawingRequired) {
              data.push(<any>{
                id: action.estimateId,
                estimateId: action.estimateId,
                name: this.translocoService.translate('ticksheet.noDrawing'),
                imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
                isDigitalDrawing: false,
                order: 1000000,
              });
            }
            if (action.type === DrawingsActionTypes.LoadDrawings) {
              return new DrawingsLoaded(data);
            } else {
              return new RefreshDrawingsSuccess(data);
            }
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.loadDrawings'));
            return of(new DrawingsLoadError(error));
          })
        )
      )
    )
  );

  lowPriorityLoadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<LowPriorityRefreshDrawings>(DrawingsActionTypes.LowPriorityRefreshDrawings),
      sampleTime(4000),
      switchMap((action) => {
        return of(new RefreshDrawings(action.estimateId));
      })
    )
  );

  updateCustomerForDrawingsOfEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType<UpdateCustomerForDrawingsOfEstimate>(DrawingsActionTypes.UpdateCustomerForDrawingsOfEstimate),
      switchMap((action) => {
        return this.drawingService.updateCustomerForDrawingsOfEstimate(action.estimateId).pipe(
          map((result) => {
            return new UpdateCustomerForDrawingsOfEstimateSuccess(action.estimateId, result.drawingsUpdatedCount);
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new UpdateCustomerForDrawingsOfEstimateError(error, action.estimateId));
          })
        );
      })
    )
  );

  saveDocumentToConvert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsActionTypes.SaveDocumentToConvert),
      mergeMap((action: { fileName: string; documentToConvert: DocumentToConvert }) => {
        return this.drawingService.saveDocumentToConvert(action.documentToConvert).pipe(
          map(() => {
            return new BeginConversion(
              action.fileName,
              action.documentToConvert.estimateId,
              action.documentToConvert.documentId
            );
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(
              new SaveDocumentToConvertError(
                error,
                action.fileName,
                action.documentToConvert.estimateId,
                action.documentToConvert.documentId
              )
            );
          })
        );
      })
    )
  );

  beginConversion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsActionTypes.BeginConversion),
      mergeMap((action: { originalFileName: string; estimateId: string; drawingId: string }) => {
        return this.trimbleConversionService.begin(action.drawingId, action.estimateId, action.originalFileName).pipe(
          map(() => {
            return new BeginConversionSuccess(action.drawingId);
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new BeginConversionError(error, action.drawingId));
          })
        );
      })
    )
  );

  drawingCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DrawingCreated>(DrawingsActionTypes.DrawingCreated),
      withLatestFrom(this.stateService.selectedEstimateId$),
      mergeMap(([action, selectedEstimateId]) => {
        const result: (LowPriorityRefreshDrawings | ConvertDrawingSuccess)[] = [];
        if (selectedEstimateId === action.estimateId) {
          result.push(new LowPriorityRefreshDrawings(action.estimateId));
        }
        if (action.isFileConverted) {
          result.push(new ConvertDrawingSuccess(null));
        }
        return result;
      })
    )
  );

  convertDrawingError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType<ConvertDrawingError>(DrawingsActionTypes.ConvertDrawingError),
        tap((action) => {
          this.toastService.error(this.translocoService.translate('drawings.convertDrawing') + action.filename);
        })
      ),
    { dispatch: false }
  );

  deleteDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawing>(DrawingsActionTypes.DeleteDrawing),
      concatMap((action) =>
        this.drawingService.deleteDrawing(action.drawingId).pipe(map(() => new DeleteDrawingSuccess(action.drawingId)))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(new DeleteDrawingsError());
      })
    )
  );

  deleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawings>(DrawingsActionTypes.DeleteDrawings),
      concatMap((action) =>
        this.drawingService.deleteDrawings(action.drawingIds).pipe(map(() => new DeleteDrawingsSuccess(action.drawingIds)))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(new DeleteDrawingsError());
      })
    )
  );

  // Because of previous-version drawings, a delete can cause changes to other drawings.  So should load drawings after a delete.  But there are others listening for
  // for DeleteDrawingsSuccess and DeleteDrawingSuccess so contiue to to produce those.
  loadAfterDeleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawingSuccess | DeleteDrawingsSuccess | DeleteDrawingsError>(DrawingsActionTypes.DeleteDrawingSuccess, DrawingsActionTypes.DeleteDrawingsSuccess, DrawingsActionTypes.DeleteDrawingsError),
      withLatestFrom(this.stateService.selectedEstimateId$),
      map(([action, selectedEstimateId]) =>
        new LoadDrawings(selectedEstimateId)
      )
    )
  );

  editDrawingName$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingName>(DrawingsActionTypes.EditDrawingName),
      concatMap((action) => {
        return this.drawingService.updateDrawingName(action.drawingId, action.newName).pipe(
          mapTo(new EditDrawingNameSuccess()),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingName') + action.newName);
            return of(new EditDrawingNameError(action.drawingId, action.oldName));
          })
        );
      })
    )
  );

  editDrawingVersionText$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingVersionText>(DrawingsActionTypes.EditDrawingVersionText),
      concatMap((action) => {
        return this.drawingService.updateDrawingVersionText(action.drawingId, action.newVersionText).pipe(
          mapTo(new EditDrawingVersionTextSuccess()),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingVersionTextUpdateError', { versionText: action.newVersionText }));
            return of(new EditDrawingVersionTextError(action.drawingId, action.oldVersionText));
          })
        );
      })
    )
  );

  swapDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SwapDrawings>(DrawingsActionTypes.SwapDrawings),
      withLatestFrom(this.stateService.selectedEstimateId$),
      concatMap(([action, selectedEstimateId]) => {
        return this.drawingService
          .swapDrawings(
            action.originalDrawingId,
            action.revisedDrawingId,
            action.revisedDrawingMatrix
          )
          .pipe(
            map((data) => {
              this.store.dispatch(new LoadDrawings(selectedEstimateId));
              return new SwapDrawingsSuccess();
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
              return of(new SwapDrawingsError());
            })
          );
      })
    )
  );

  getDrawingsWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType<GetDrawingsWithAnnotations>(DrawingsActionTypes.GetDrawingsWithAnnotations),
      concatMap((action) => {
        return this.drawingService.getDrawingsWithAnnotations(action.payload).pipe(
          map((drawingIds: string[]) => {
            return new GetDrawingsWithAnnotationsSuccess(drawingIds);
          }),
          catchError((_) => {
            return of(new GetDrawingsWithAnnotationsError());
          })
        );
      })
    )
  );

  orchestrateCopyAnnotationsToNewDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<OrchestrateCopyAnnotationsToNewDrawing>(DrawingsActionTypes.OrchestrateCopyAnnotationsToNewDrawing),
      concatMap((action) => {
        return this.drawingService.orchestrateCopyAnnotationsToNewDrawing(action.originalDrawingId, action.revisedDrawingId, action.matrix).pipe(
          map((returnString: string) => {
            return new OrchestrateCopyAnnotationsToNewDrawingSuccess();
          }),
          catchError((_) => {
            return of(new OrchestrateCopyAnnotationsToNewDrawingError());
          })
        );
      })
    )
  );

  editDrawingStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingStatus>(DrawingsActionTypes.EditDrawingStatus),
      concatMap((action) => {
        return this.drawingService.updateDrawingStatus(action.drawingId, action.newStatus).pipe(
          mapTo(new EditDrawingStatusSuccess()),
          catchError((err) => {
            this.toastService.error(
              this.translocoService.translate('drawingsFeature.newDrawingList.editDrawingStatusError') +
                action.newStatus
            );
            return of(new EditDrawingStatusError(action.drawingId, action.oldStatus));
          })
        );
      })
    )
  );

  editDrawingOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingOrder>(DrawingsActionTypes.EditDrawingOrder),
      concatMap((action) => {
        return this.drawingService.updateDrawingOrder(action.id, action.newValue).pipe(
          mapTo(new EditDrawingOrderSuccess()),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingOrder'));
            return of(new EditDrawingOrderError(action.id, action.oldValue));
          })
        );
      })
    )
  );

  editDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingScale>(DrawingsActionTypes.EditDrawingScale),
      concatMap((action) => {
        return this.drawingService.updateDrawingFullScale(action.drawingId, action.newScale).pipe(
          mapTo(new EditDrawingScaleSuccess()),
          catchError((err) => {
            this.toastService.error(
              this.translocoService.translate('drawings.editDrawingScale') + action.newScale.name
            );
            return of(new EditDrawingScaleError(action.drawingId, action.oldScaleId));
          })
        );
      })
    )
  );

  editMultipleDrawingsScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditMultipleDrawingsScale>(DrawingsActionTypes.EditMultipleDrawingsScale),
      concatMap((action) => {
        return this.drawingService.updateMultipleDrawingsFullScale(action.drawingIds, action.newScale).pipe(
          map(() => new EditMultipleDrawingsScaleSuccess()),
          catchError((_) => of(new EditMultipleDrawingsScaleError()))
        );
      })
    )
  );

  editDrawingRotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType<EditDrawingRotation>(DrawingsActionTypes.EditDrawingRotation),
      concatMap((action) => {
        return this.drawingService.updateDrawingRotation(action.drawingId, action.newRotation).pipe(
          mapTo(new EditDrawingRotationSuccess()),
          catchError((err) => {
            this.toastService.error(
              this.translocoService.translate('drawings.editDrawingRotation') + action.newRotation
            );
            return of(new EditDrawingRotationError(action.drawingId, action.oldRotation));
          })
        );
      })
    )
  );

  saveCalibratedDrawingScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SaveCalibratedDrawingScale>(DrawingsActionTypes.SaveCalibratedDrawingScale),
      concatMap((action) => {
        return this.drawingService
          .updateDrawingFullScale(action.calibratedScale.drawingId, action.calibratedScale)
          .pipe(
            map((data) => new CalibratedScaleSaved(action.calibratedScale)),
            catchError((error) => of(new SaveCalibratedDrawingScaleError(error)))
          );
      })
    )
  );

  saveLegend$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SaveLegend>(DrawingsActionTypes.SaveLegend),
      switchMap((action) => {
        return this.drawingService.saveLegend(action.drawingId, action.legend).pipe(
          map(() => {
            return new SaveLegendSuccess(action.drawingId, action.legend);
          }),
          catchError((error) => {
            return of(new SaveLegendError(error, action.drawingId, action.legend));
          })
        );
      })
    )
  );

  restoreDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<RestoreDrawing>(DrawingsActionTypes.RestoreDrawing),
      switchMap((action) => {
        return this.drawingService.restoreDrawing(action.drawingId).pipe(
          map(() => {
            return new RestoreDrawingSuccess(action.drawingId);
          }),
          catchError((error) => {
            return of(new RestoreDrawingError(error, action.drawingId));
          })
        );
      })
    )
  );

  restoreDrawingSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType<RestoreDrawingSuccess>(DrawingsActionTypes.RestoreDrawingSuccess),
      withLatestFrom(this.stateService.selectedEstimateId$),
      map(([_action, selectedEstimateId]) => {
        return new RefreshDrawings(selectedEstimateId);
      })
    )
  );

  nextDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<NextDrawing>(DrawingsActionTypes.NextDrawing),
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        const nextDrawingId = drawingIndex == drawings.length - 1 ? drawings[0].id : drawings[drawingIndex + 1].id;
        return of(new NextDrawingSuccess(nextDrawingId));
      })
    )
  );

  previousDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<PreviousDrawing>(DrawingsActionTypes.PreviousDrawing),
      withLatestFrom(this.drawingFacade.currentActiveDrawings$, this.drawingFacade.selectedId$),
      filter(([, drawings]) => drawings.length > 0),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
        if (drawingIndex == -1) {
          const firstDrawingId = drawings[0].id;
          return of(new PreviousDrawingSuccess(firstDrawingId));
        }

        const previousDrawingId = drawingIndex == 0 ? drawings[drawings.length - 1].id : drawings[drawingIndex - 1].id;
        return of(new PreviousDrawingSuccess(previousDrawingId));
      })
    )
  );

  saveDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SaveDrawingOverlay>(DrawingsActionTypes.SaveDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.saveDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return new SaveDrawingOverlaySuccess(data);
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(new SaveDrawingOverlayError(err));
          })
        );
      })
    )
  );

  realignDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<RealignDrawingOverlay>(DrawingsActionTypes.RealignDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.realignDrawingOverlay(
          action.overlay.initialDrawingMatrix,
          action.overlay.revisedDrawingMatrix,
          action.overlay.id
        ).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return new RealignDrawingOverlaySuccess(data);
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(new RealignDrawingOverlayError(err));
          })
        );
      })
    )
  );

  replaceDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<ReplaceDrawingOverlay>(DrawingsActionTypes.ReplaceDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.replaceDrawingOverlay(action.overlay).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
            return new ReplaceDrawingOverlaySuccess(data);
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(new ReplaceDrawingOverlayError(err));
          })
        );
      })
    )
  );

  // this is similar to replaceDrawingOverlay$ but is for updating properties like color and transparencey, so no snackbar
  // on success, and the service just finds the overlay by id and updates it (writes over it)
  updateDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<UpdateDrawingOverlay>(DrawingsActionTypes.UpdateDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.updateDrawingOverlay(action.overlay).pipe(
          map((data) => {
            return new UpdateDrawingOverlaySuccess(data);
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
            return of(new UpdateDrawingOverlayError(err));
          })
        );
      })
    )
  );

  saveAndSwapDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SaveAndSwapDrawingOverlay>(DrawingsActionTypes.SaveAndSwapDrawingOverlay),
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
            switchMap(() => {
              return this.drawingService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return new SaveAndSwapDrawingOverlaySuccess(data);
            }),
            catchError((err) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(new SaveAndSwapDrawingOverlayError(err));
            })
          );
        } else {
          return this.drawingService.saveDrawingOverlay(action[0].overlay).pipe(
            switchMap(() => {
              return this.drawingService.swapDrawingOverlay(action[0].overlay);
            }),
            map((data) => {
              this.toastService.success(this.translocoService.translate('drawings.saveDrawingOverlaySuccess'));
              return new SaveAndSwapDrawingOverlaySuccess(data);
            }),
            catchError((err) => {
              this.toastService.error(this.translocoService.translate('drawings.saveDrawingOverlayError'));
              return of(new SaveAndSwapDrawingOverlayError(err));
            })
          );
        }
      })
    )
  );

  getDrawingOverlays$ = createEffect(() =>
    this.actions$.pipe(
      ofType<GetDrawingOverlays>(DrawingsActionTypes.GetDrawingOverlays),
      switchMap((action) => {
        return this.drawingService.getDrawingOverlays(action.estimateId).pipe(
          map((data) => {
            return new GetDrawingOverlaysSuccess(data);
          }),
          catchError((err) => {
            return of(new GetDrawingOverlaysError(err));
          })
        );
      })
    )
  );

  deleteDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawingOverlay>(DrawingsActionTypes.DeleteDrawingOverlay),
      switchMap((action) => {
        return this.drawingService.deleteDrawingOverlay(action.drawingOverlayId).pipe(
          map((data) => {
            this.toastService.success(this.translocoService.translate('drawings.deleteDrawingOverlaySuccess'));
            return new DeleteDrawingOverlaySuccess(action.drawingOverlayId);
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('drawings.deleteDrawingOverlayError'));
            return of(new DeleteDrawingOverlayError(err));
          })
        );
      })
    )
  );

  changeSelectedFolderWhenSelectedDrawingIsChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsActionTypes.SelectDrawing),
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
          return of(new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged }));
        }

        const drawingFile = drawingsFilesAndFolders.find((x) => x.id === selectedDrawing.connectFileId);
        const drawingParentFolder = drawingsFilesAndFolders.find((x) => x.id === drawingFile.parentId);
        const newCurrentDrawingsSelectionValue = drawingParentFolder
          ? { type: DrawingsSelectionOptions.folder, id: drawingParentFolder.id, name: drawingParentFolder.name }
          : { type: DrawingsSelectionOptions.unmanaged as const };

        return of(new SetCurrentDrawingsSelection(newCurrentDrawingsSelectionValue));
      })
    )
  );

  ngrxOnInitEffects() {
    this.trimbleNotificationsService.startConnection();
    this.trimbleNotificationsService.drawingCreated$.subscribe((args) => {
      this.store.dispatch(new DrawingCreated(args.drawingId, args.estimateId, args.isFileConverted));
    });
    this.trimbleNotificationsService.conversionError$.subscribe((args) => {
      this.store.dispatch(new ConvertDrawingError('', args.drawingId, ''));
    });

    return { type: DrawingsActionTypes.DrawingEffectsInit };
  }
}
