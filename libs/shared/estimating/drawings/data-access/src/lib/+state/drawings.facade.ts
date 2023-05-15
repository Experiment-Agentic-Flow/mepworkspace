import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay, Legend, StatusType, UploadRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  ClearSelectedDrawing,
  ClearSelectedDrawingIds,
  DeleteDrawing,
  DeleteDrawings,
  DownloadDrawings,
  EditDrawingName,
  EditDrawingOrder,
  EditDrawingRotation,
  EditDrawingScale,
  EditDrawingStatus,
  EditMultipleDrawingsScale,
  GetDrawingsWithAnnotations,
  LoadDrawings,
  LoadDrawingScales,
  NextDrawing,
  PreviousDrawing,
  SelectPreviouslySelectedDrawing,
  QueryUploadedDrawings,
  RefreshDrawings,
  RequestUploadDrawingBatch,
  RestoreDrawing,
  SaveCalibratedDrawingScale,
  SaveDocumentToConvert,
  SaveLegend,
  SelectDrawing,
  SelectDrawingIds,
  SelectDrawingScale,
  SetCalibratedDrawingScale,
  SelectNextSelectedDrawing,
  SortDrawings,
  SwapDrawings,
  DownloadDrawingWithAnnotations,
  SetDrawingsListFilterText,
  SaveDrawingOverlay,
  GetDrawingOverlays,
  DeleteDrawingOverlay,
  SaveAndSwapDrawingOverlay,
  ReplaceDrawingOverlay,
  UpdateDrawingOverlay,  
  DownloadDrawingOverlay,
  DownloadMultipleDrawingOverlays,
} from './drawings.actions';
import { drawingsQuery } from './drawings.selectors';

@Injectable({
  providedIn: 'root',
})
export class DrawingsFacade {
  constructor(
    private trimbleConversionService: TrimbleConversionService,
    private store: Store<any>,
    private stateService: StateService
  ) {}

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
      return drawings.filter((drawing) => drawing.estimateId === estId);
    })
  );

  allScales$ = this.store.select(drawingsQuery.getAllScales);

  convertingDrawings$ = this.store.select(drawingsQuery.getConvertingDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([conversions, estId]) => {
      return conversions ? conversions.filter((drawing) => drawing.estimateId === estId) : [];
    })
  );

  selectedDrawingIds$ = this.store.select(drawingsQuery.getSelectedDrawingIds);
  // Conversion Serverless
  pendingConversions$ = this.store.select(drawingsQuery.getPendingConversions);
  conversionResults$ = this.store.select(drawingsQuery.getConversionResults);

  busy$ = this.store.select(drawingsQuery.getBusy);

  isDrawingSwapComplete$ = this.store.select(drawingsQuery.getIsDrawingSwapComplete);
  isDrawingSwapError$ = this.store.select(drawingsQuery.getIsDrawingSwapError);

  isLoadDrawingsWithAnnotationsSuccess$ = this.store.select(drawingsQuery.getLoadDrawingsWithAnnotationsSuccess);

  activeSort$ = this.store.select(drawingsQuery.getActiveSort);

  drawingsListFilterText$ = this.store.select(drawingsQuery.getDrawingsListFilterText);

  drawingOverlays$ = this.store.select(drawingsQuery.getDrawingOverlayList);

  isDownloadDrawingOverlayInProgress$ = this.store.select(drawingsQuery.getIsDownloadDrawingOverlayInProgress);

  /** Upload drawing files for conversion via Trimble.Conversion */
  uploadDrawings(files: File[], estimateId: string) {
    return this.trimbleConversionService.uploadFiles(files, (fileName, drawingId) => {
      this.saveDocumentToConvert(fileName, estimateId, drawingId);
    });
  }

  loadAll(estimateId) {
    this.store.dispatch(new LoadDrawings(estimateId));
  }

  refreshDrawings(estimateId: string) {
    this.store.dispatch(new RefreshDrawings(estimateId));
  }

  loadAllScales() {
    this.store.dispatch(new LoadDrawingScales());
  }

  /** Begin conversion via Trimble.Conversion */
  saveDocumentToConvert(fileName: string, estimateId: string, drawingId: string) {
    this.store.dispatch(new SaveDocumentToConvert(fileName, estimateId, drawingId));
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

  nextDrawing() {
    this.store.dispatch(new NextDrawing());
  }

  previousDrawing() {
    this.store.dispatch(new PreviousDrawing());
  }

  selectPreviouslySelectedDrawing() {
    this.store.dispatch(new SelectPreviouslySelectedDrawing());
  }

  selectNextSelectedDrawing() {
    this.store.dispatch(new SelectNextSelectedDrawing());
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

  swapDrawings(orginalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix) {
    this.store.dispatch(
      new SwapDrawings(orginalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix)
    );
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

  saveLegend(drawingId: string, legend: Legend) {
    this.store.dispatch(new SaveLegend(drawingId, legend));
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

  downloadDrawings(drawingIds: string[], estimateName: string) {
    this.store.dispatch(new DownloadDrawings(drawingIds, estimateName));
  }

  downloadDrawingWithAnnotations(drawingId: string, annotations: AnnotationGroup[]) {
    this.store.dispatch(new DownloadDrawingWithAnnotations(drawingId, annotations));
  }

  restoreDrawing(drawingId: string) {
    this.store.dispatch(new RestoreDrawing(drawingId));
  }

  sortDrawings(sortBy: keyof Drawing, sortOrder: 'asc' | 'desc') {
    this.store.dispatch(new SortDrawings(sortBy, sortOrder));
  }

  setDrawingsListFilterText(text: string) {
    this.store.dispatch(new SetDrawingsListFilterText(text));
  }

  saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean) {
    if (onCopyAnnotations){
      this.store.dispatch(new SaveAndSwapDrawingOverlay(overlay));
    }
    else{
      this.store.dispatch(new SaveDrawingOverlay(overlay));
    }
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(new ReplaceDrawingOverlay(overlay));
  }
  
  updateDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(new UpdateDrawingOverlay(overlay));
  }

  getDrawingOverlays(estimateId: string) {
    this.store.dispatch(new GetDrawingOverlays(estimateId));
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    this.store.dispatch(new DeleteDrawingOverlay(drawingOverlayId));
  }

  downloadDrawingOverlay(drawingOverlay: DrawingOverlay) {
    this.store.dispatch(new DownloadDrawingOverlay(drawingOverlay));
  }

  downloadMultipleDrawingOverlays(drawingOverlays: DrawingOverlay[]) {
    this.store.dispatch(new DownloadMultipleDrawingOverlays(drawingOverlays));
  }
}
