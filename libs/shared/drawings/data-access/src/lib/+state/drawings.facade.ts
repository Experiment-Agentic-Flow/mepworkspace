import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import {
  LoadDrawings,
  ConvertDrawing,
  SelectDrawing,
  ClearSelectedDrawing,
  EditDrawingName,
  LoadDrawingScales,
  SelectDrawingScale,
  SetCalibratedDrawingScale,
  EditDrawingScale,
  DeleteDrawing,
  EditDrawingOrder,
  SaveCalibratedDrawingScale,
  EditDrawingRotation,
  QueryUploadedDrawings,
  RequestUploadDrawingBatch,
  SelectDrawingIds,
  ClearSelectedDrawingIds,
  EditDrawingStatus,
  GetDrawingsWithAnnotations,
  DeleteDrawings,
  EditMultipleDrawingsScale,
  SaveDocumentToConvert,
  DrawingCreated,
  ConvertDrawingError,
} from './drawings.actions';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { UploadRequest } from '../models/upload-request';
import { StatusType } from '../models/status-type';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import { TrimbleNotificationsService } from '../services/trimble-notifications.service';

@Injectable({
  providedIn: 'root'
})
export class DrawingsFacade {
  constructor(
    private trimbleConversionService: TrimbleConversionService,
    private store: Store<any>,
    private stateService: StateService,
    trimbleNotificationsService: TrimbleNotificationsService,
  ) {
    stateService.useTrimbleConversionService$
      .pipe(
        filter((use) => use),
        take(1)
      )
      .subscribe(() => {
        trimbleNotificationsService.startConnection();
        trimbleNotificationsService.drawingCreated$.subscribe((args) => {
          this.store.dispatch(new DrawingCreated(args.drawingId, args.estimateId, args.isFileConverted));
        });
        trimbleNotificationsService.conversionError$.subscribe((args) => {
          this.store.dispatch(new ConvertDrawingError('', args.drawingId, ''));
        });
      });
  }

  loaded$ = this.store.select(drawingsQuery.getDrawingsLoaded);

  selectedDrawing$ = this.store.select(drawingsQuery.getSelectedDrawings);

  isDigitalDrawing$ = this.store.select(drawingsQuery.getIsDigitalDrawing);

  activeDrawingScale$ = this.store.select(drawingsQuery.getActiveDrawingScale);

  allCalibratedDrawingScales$ = this.store.select(drawingsQuery.getAllCalibratedDrawingScales);

  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  scalesLoaded$ = this.store.select(drawingsQuery.getScalesLoaded);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllDrawingScales);

  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);

  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);

  suggestedScale$ = this.store.select(drawingsQuery.getSuggestedScale);

  allDrawings$ = this.store.select(drawingsQuery.getAllDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([drawings, estId]) => {
      return drawings.filter(drawing => drawing.estimateId === estId)
    })
  );

  allScales$ = this.store.select(drawingsQuery.getAllScales);

  convertingDrawings$ = this.store.select(drawingsQuery.getConvertingDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([conversions, estId]) => {
      return conversions ? conversions.filter(drawing => drawing.estimateId === estId) : []
    })
  );

  selectedDrawingIds$ = this.store.select(drawingsQuery.getSelectedDrawingIds);
  // Conversion Serverless
  pendingConversions$ = this.store.select(drawingsQuery.getPendingConversions);
  conversionResults$ = this.store.select(drawingsQuery.getConversionResults);

  busy$ = this.store.select(drawingsQuery.getBusy);

  /** Upload drawing files for conversion via Trimble.Conversion */
  uploadDrawings(files: File[], estimateId: string) {
    return this.trimbleConversionService.uploadFiles(files, (fileName, drawingId) => {
      this.saveDocumentToConvert(fileName, estimateId, drawingId);
    });
  }

  loadAll(estimateId) {
    this.store.dispatch(new LoadDrawings(estimateId));
  }

  loadAllScales() {
    this.store.dispatch(new LoadDrawingScales());
  }

  /** Begin conversion via Trimble.Conversion */
  saveDocumentToConvert(fileName: string, estimateId: string, drawingId: string) {
    this.store.dispatch(new SaveDocumentToConvert(fileName, estimateId, drawingId));
  }

  /** Begin conversion via MEP.Conversion */
  convertDrawing(convertId: string, filename: string, estimateId, userId: string) {
    this.store.dispatch(new ConvertDrawing(convertId, filename, estimateId, userId));
  }

  selectDrawing(drawingId: string) {
    this.store.dispatch(new SelectDrawing(drawingId));
  }

  clearSelectedDrawing() {
    this.store.dispatch(new ClearSelectedDrawing());
  }

  deleteDrawing(drawingId: string) {
    this.store.dispatch(new DeleteDrawing(drawingId));
  }

  deleteDrawings(drawingIds: string[]) {
    this.store.dispatch(new DeleteDrawings(drawingIds));
  }

  editDrawingName(drawingId: string, newName: string, oldName: string) {
    this.store.dispatch(new EditDrawingName(drawingId, newName, oldName));
  }

  editDrawingOrder(drawingId: string, newOrder: number, oldOrder: number) {
    this.store.dispatch(new EditDrawingOrder(drawingId, newOrder, oldOrder));
  }

  editDrawingRotation(drawingId: string, newRotation: any, oldRotation: any) {
    this.store.dispatch(new EditDrawingRotation(drawingId, newRotation, oldRotation));
  }

  editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string) {
    this.store.dispatch(new EditDrawingScale(drawingId, newScale, oldScaleId));
  }

  editMultipleDrawingsScale(drawingIds: string[], newScale: Scale) {
    this.store.dispatch(new EditMultipleDrawingsScale(drawingIds, newScale));
  }

  editDrawingStatus(drawingId: string, newStatus: StatusType, oldStatus: StatusType) {
    this.store.dispatch(new EditDrawingStatus(drawingId, newStatus, oldStatus));
  }

  selectDrawingScale(scaleId: string) {
    this.store.dispatch(new SelectDrawingScale(scaleId));
  }

  setCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SetCalibratedDrawingScale(calibratedScale));
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SaveCalibratedDrawingScale(calibratedScale));
  }

  /** Conversion Serverless upload */
  uploadDrawingBatch(request: UploadRequest) {
    this.store.dispatch(new RequestUploadDrawingBatch(request));
  }

  /** Conversion Serverless query */
  queryDrawings(conversionId: string, estimateId: string) {
    this.store.dispatch(new QueryUploadedDrawings(conversionId, estimateId));
  }

  setSelectedDrawingIds(drawingIds: string[]) {
    this.store.dispatch(new SelectDrawingIds(drawingIds));
  }

  clearSelectedDrawingIds() {
    this.store.dispatch(new ClearSelectedDrawingIds());
  }
  getDrawingsWithAnnotations(estimateId: string) {
    this.store.dispatch(new GetDrawingsWithAnnotations(estimateId));
  }
}
