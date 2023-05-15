import { Injectable } from '@angular/core';
import { Page } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetch } from '@nrwl/angular';
import { combineLatest, of } from 'rxjs';
import {
  catchError,
  concatMap,
  map,
  mapTo,
  mergeMap,
  sampleTime,
  switchMap,
  take,
  tap,
  withLatestFrom,
} from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { DrawingsService } from '../services/drawings.service';
import { ExportService } from '../services/export.service';
import { IsometricScalesService } from '../services/isometric-scales.service';
import { ScalesService } from '../services/scales.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import { TrimbleNotificationsService } from '../services/trimble-notifications.service';
import {
  BeginConversion,
  BeginConversionError,
  BeginConversionSuccess,
  CalibratedScaleSaved,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  DeleteDrawings,
  DeleteDrawingsError,
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DownloadDrawingWithAnnotations,
  DownloadDrawingWithAnnotationsSuccess,
  DownloadDrawingWithAnnotationsError,
  DownloadDrawings,
  DownloadDrawingsError,
  DownloadDrawingsSuccess,
  DrawingCreated,
  DrawingsActionTypes,
  DrawingScalesLoaded,
  DrawingScalesLoadError,
  DrawingsLoaded,
  DrawingsLoadError,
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
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleError,
  EditMultipleDrawingsScaleSuccess,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsError,
  GetDrawingsWithAnnotationsSuccess,
  LoadDrawings,
  LoadDrawingScales,
  LowPriorityRefreshDrawings,
  NextDrawing,
  NextDrawingSuccess,
  PreviousDrawing,
  PreviousDrawingSuccess,
  QueryUploadedDrawings,
  QueryUploadedDrawingsError,
  QueryUploadedDrawingsSuccess,
  RefreshDrawings,
  RefreshDrawingsSuccess,
  RequestUploadDrawingBatch,
  RequestUploadDrawingBatchError,
  RestoreDrawing,
  RestoreDrawingError,
  RestoreDrawingSuccess,
  SaveCalibratedDrawingScale,
  SaveCalibratedDrawingScaleError,
  SaveDocumentToConvertError,
  SaveLegend,
  SaveLegendError,
  SaveLegendSuccess,
  SwapDrawings,
  SwapDrawingsError,
  SwapDrawingsSuccess,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateError,
  UpdateCustomerForDrawingsOfEstimateSuccess,
  UploadDrawing,
  UploadDrawingError,
  UploadDrawingSuccess,
  SaveDrawingOverlay,
  SaveDrawingOverlaySuccess,
  SaveDrawingOverlayError,
  GetDrawingOverlays,
  GetDrawingOverlaysSuccess,
  GetDrawingOverlaysError,
  DeleteDrawingOverlay,
  DeleteDrawingOverlayError,
  DeleteDrawingOverlaySuccess,
  SaveAndSwapDrawingOverlay,
  SaveAndSwapDrawingOverlaySuccess,
  SaveAndSwapDrawingOverlayError,
  ReplaceDrawingOverlay,
  ReplaceDrawingOverlaySuccess,
  ReplaceDrawingOverlayError,
  UpdateDrawingOverlay,
  UpdateDrawingOverlaySuccess,
  UpdateDrawingOverlayError,  
  DownloadDrawingOverlay,
  DownloadDrawingOverlaySuccess,
  DownloadDrawingOverlayError,
  DownloadMultipleDrawingOverlays,
  DownloadMultipleDrawingOverlaysSuccess,
  DownloadMultipleDrawingOverlaysError
} from './drawings.actions';
import { DrawingsFacade } from './drawings.facade';
import { DrawingsState } from './drawings.reducer';

@Injectable({
  providedIn: 'root',
})
export class DrawingsEffects implements OnInitEffects {
  constructor(
    private drawingsStateStore: Store<DrawingsState>,
    private drawingService: DrawingsService,
    private exportService: ExportService,
    private actions$: Actions,
    private toastService: ToastService,
    private scalesService: ScalesService,
    private store: Store<any>,
    private translocoService: TranslocoService,
    private trimbleConversionService: TrimbleConversionService,
    private trimbleNotificationsService: TrimbleNotificationsService,
    private stateService: StateService,
    private isometricScaleService: IsometricScalesService,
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
      mergeMap((action: { fileName: string; estimateId: string; drawingId: string }) => {
        return this.drawingService.saveDocumentToConvert(action.drawingId, action.estimateId).pipe(
          map(() => {
            return new BeginConversion(action.fileName, action.estimateId, action.drawingId);
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new SaveDocumentToConvertError(error, action.fileName, action.estimateId, action.drawingId));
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
      ofType<EditDrawingName>(DrawingsActionTypes.DeleteDrawing),
      concatMap((action) =>
        this.drawingService.deleteDrawing(action.drawingId).pipe(mapTo(new DeleteDrawingSuccess(action.drawingId)))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return this.stateService.selectedEstimateId$.pipe(
          switchMap((selectedEstimateId) => {
            return of(new LoadDrawings(selectedEstimateId));
          })
        );
      })
    )
  );

  deleteDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawings>(DrawingsActionTypes.DeleteDrawings),
      concatMap((action) =>
        this.drawingService.deleteDrawings(action.drawingIds).pipe(mapTo(new DeleteDrawingsSuccess(action.drawingIds)))
      ),
      catchError((err) => {
        this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
        return of(new DeleteDrawingsError());
      })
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

  swapDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SwapDrawings>(DrawingsActionTypes.SwapDrawings),
      withLatestFrom(this.stateService.selectedEstimateId$),
      concatMap(([action, selectedEstimateId]) => {
        return this.drawingService
          .swapDrawings(
            action.originalDrawingId,
            action.revisedDrawingId,
            action.originalDrawingNewName,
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

  loadDrawingScales$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsActionTypes.LoadDrawingScales),
      withLatestFrom(this.drawingsStateStore),
      fetch({
        run: (action: LoadDrawingScales, state: any) => {
          const isMetric: boolean = state.estimates.estimateList
            .find((x) => x.id === state.estimates.selectedId)
            .measurementSystem.startsWith('Metric');
          const selectedDrawingId = state.drawings.selectedId;
          return this.scalesService.getScalesForTenant(isMetric, selectedDrawingId).pipe(
            take(1),
            map((data) => {
              if (isMetric) {
                data.push(this.isometricScaleService.getIsoMetricScale());
              } else {
                data.push(this.isometricScaleService.getIsoScale());
              }

              return new DrawingScalesLoaded(data);
            })
          );
        },
        onError: (action: LoadDrawingScales, error) => {
          return new DrawingScalesLoadError(error);
        },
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

  // Conversion Serverless

  requestUploadDrawingBatch$ = createEffect(() =>
    this.actions$.pipe(
      ofType<RequestUploadDrawingBatch>(DrawingsActionTypes.RequestUploadDrawingBatch),
      concatMap((action) =>
        this.drawingService.requestUploadDrawings(action.requests).pipe(
          map((data) => new UploadDrawing(data, action.requests.files)),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new RequestUploadDrawingBatchError(error));
          })
        )
      )
    )
  );

  uploadDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<UploadDrawing>(DrawingsActionTypes.UploadDrawing),
      concatMap((action) =>
        this.drawingService.uploadDrawings(action.response, action.files).pipe(
          map((data) => new UploadDrawingSuccess(data)),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new UploadDrawingError(error));
          })
        )
      )
    )
  );

  queryUploadedDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<QueryUploadedDrawings>(DrawingsActionTypes.QueryUploadedDrawings),
      concatMap((action) => {
        return this.drawingService.queryUploadedDrawing(action.conversionId, action.estimateId).pipe(
          map((data: Page[]) => new QueryUploadedDrawingsSuccess(data)),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('drawings.convertDrawing'));
            return of(new QueryUploadedDrawingsError(error));
          })
        );
      })
    )
  );

  downloadDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DownloadDrawings>(DrawingsActionTypes.DownloadDrawings),
      switchMap((action) => {
        return this.exportService.exportDrawings(action.drawingIds, action.estimateName).pipe(
          map(() => new DownloadDrawingsSuccess()),
          catchError((err) => {
            console.error(err);
            this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
            return of(new DownloadDrawingsError());
          })
        );
      })
    )
  );

  downloadDrawingWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DownloadDrawingWithAnnotations>(DrawingsActionTypes.DownloadDrawingWithAnnotations),
      switchMap((action) => {
        return this.exportService.exportDrawingWithAnnotations(action.drawingId, action.annotationGroups).pipe(
          map(() => {
            this.toastService.success(this.translocoService.translate('drawings.drawingExportSuccess'));
            return new DownloadDrawingWithAnnotationsSuccess();
          }),
          catchError((err) => {
            console.error(err);
            this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
            return of(new DownloadDrawingWithAnnotationsError());
          })
        );
      })
    )
  );

  nextDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType<NextDrawing>(DrawingsActionTypes.NextDrawing),
      withLatestFrom(this.drawingFacade.allDrawings$, this.drawingFacade.selectedId$),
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
      withLatestFrom(this.drawingFacade.allDrawings$, this.drawingFacade.selectedId$),
      switchMap(([_, drawings, selectedDrawingId]) => {
        const drawingIndex = drawings.findIndex((drawing) => drawing.id === selectedDrawingId);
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

  downloadDrawingOverlay$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DownloadDrawingOverlay>(DrawingsActionTypes.DownloadDrawingOverlay),
      switchMap((action) => {
        return this.exportService.exportOverlay(action.drawingOverlay).pipe(
          map(() => {
            return new DownloadDrawingOverlaySuccess()}),
          catchError((err) => {
            console.error(err);
            return of(new DownloadDrawingOverlayError(err));
          })
        );
      })
    )
  );

  downloadMultipleDrawingOverlays$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DownloadMultipleDrawingOverlays>(DrawingsActionTypes.DownloadMultipleDrawingOverlays),
      switchMap((action) => {
        return this.exportService.exportMultipleOverlays(action.drawingOverlays).pipe(
          map(() => {
            return new DownloadMultipleDrawingOverlaysSuccess()}),
          catchError((err) => {
            console.error(err);
            return of(new DownloadMultipleDrawingOverlaysError(err));
          })
        );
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
