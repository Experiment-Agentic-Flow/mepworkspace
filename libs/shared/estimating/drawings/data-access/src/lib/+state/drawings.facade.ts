import { Injectable } from '@angular/core';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelection,
  DrawingsSelectionOptions,
  Legend,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { Store } from '@ngrx/store';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  ClearSelectedDrawing,
  ClearSelectedDrawingIds,
  CreateDrawingVersion,
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawings,
  EditDrawingName,
  EditDrawingOrder,
  EditDrawingRotation,
  EditDrawingScale,
  EditDrawingStatus,
  EditDrawingVersionText,
  EditMultipleDrawingsScale,
  GetDrawingOverlays,
  GetDrawingsWithAnnotations,
  LoadDrawings,
  NextDrawing,
  OrchestrateCopyAnnotationsToNewDrawing,
  PreviousDrawing,
  RefreshDrawings,
  ReplaceDrawingOverlay,
  RestoreDrawing,
  SaveAndSwapDrawingOverlay,
  SaveCalibratedDrawingScale,
  SaveDocumentToConvert,
  SaveDrawingOverlay,
  SaveLegend,
  SelectDrawing,
  SelectDrawingIds,
  SelectNextSelectedDrawing,
  SelectPreviouslySelectedDrawing,
  SetCurrentDrawingsSelection,
  SetDrawingsListFilterText,
  SortDrawings,
  UpdateDrawingOverlay,
} from './drawings.actions';
import { drawingsQuery } from './drawings.selectors';

@Injectable({
  providedIn: 'root',
})
export class DrawingsFacade {
  constructor(
    private stateService: StateService,
    private store: Store<any>,
    private trimbleConversionService: TrimbleConversionService
  ) {}

  loaded$ = this.store.select(drawingsQuery.getDrawingsLoaded);

  selectedDrawing$ = this.store.select(drawingsQuery.getSelectedDrawing);

  isDigitalDrawing$ = this.store.select(drawingsQuery.getIsDigitalDrawing);

  activeDrawingScale$ = this.store.select(drawingsQuery.getActiveDrawingScale);

  allCalibratedDrawingScales$ = this.store.select(drawingsQuery.getAllCalibratedDrawingScales);

  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllDrawingScales);

  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);

  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);

  suggestedScale$ = this.store.select(drawingsQuery.getSuggestedScale);

  allActiveDrawings$ = this.store.select(drawingsQuery.getAllActiveDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([drawings, estId]) => {
      return drawings.filter((drawing) => drawing.estimateId === estId);
    })
  );

  allActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getAllActiveAndInactiveDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([drawings, estId]) => {
      return drawings.filter((drawing) => drawing.estimateId === estId);
    })
  );

  convertingDrawings$ = this.store.select(drawingsQuery.getConvertingDrawings).pipe(
    withLatestFrom(this.stateService.selectedEstimateId$),
    map(([conversions, estId]) => {
      return conversions ? conversions.filter((drawing) => drawing.estimateId === estId) : [];
    })
  );

  selectedDrawingIds$ = this.store.select(drawingsQuery.getSelectedDrawingIds);

  busy$ = this.store.select(drawingsQuery.getBusy);

  isDrawingSwapComplete$ = this.store.select(drawingsQuery.getIsDrawingSwapComplete);
  isDrawingSwapError$ = this.store.select(drawingsQuery.getIsDrawingSwapError);

  isLoadDrawingsWithAnnotationsSuccess$ = this.store.select(drawingsQuery.getLoadDrawingsWithAnnotationsSuccess);

  activeSort$ = this.store.select(drawingsQuery.getActiveSort);

  drawingsListFilterText$ = this.store.select(drawingsQuery.getDrawingsListFilterText);

  drawingOverlays$ = this.store.select(drawingsQuery.getDrawingOverlayList);

  currentDrawingsSelection$ = this.store.select(drawingsQuery.getCurrentDrawingsSelection);

  currentActiveDrawings$ = this.store.select(drawingsQuery.getCurrentActiveDrawings);

  currentActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getCurrentActiveAndInactiveDrawings);

  activeDrawingsFilesAndFolders$ = this.store.select(drawingsQuery.getActiveDrawingsFilesAndFolders);

  activeAndInactiveDrawingsFilesAndFolders$ = this.store.select(
    drawingsQuery.getActiveAndInactiveDrawingsFilesAndFolders
  );

  unmanagedActiveDrawings$ = this.store.select(drawingsQuery.getUnmanagedActiveDrawings);

  unmanagedActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getUnmanagedActiveAndInactiveDrawings);

  /** Upload drawing files for conversion via Trimble.Conversion */
  uploadDrawings(
    files: { blob: Blob; fileName: string; connectFileId: string | Promise<string> }[],
    estimateId: string
  ) {
    return this.trimbleConversionService.uploadFiles(files, async (fileName, documentId, connectFileId) => {
      const resolvedConnectFileId = await connectFileId;

      this.saveDocumentToConvert(fileName, {
        estimateId,
        connectFileId: resolvedConnectFileId,
        documentId,
        scaleId: NOT_SET_SCALE_ID,
      });
    });
  }

  loadAll(estimateId: string) {
    this.store
      .select(drawingsQuery.getAllActiveDrawings)
      .pipe(take(1))
      .subscribe((allDrawings) => {
        const loadDrawingsAction = LoadDrawings({ estimateId });
        this.store.dispatch(loadDrawingsAction);

        const previousEstimateId = allDrawings[0]?.estimateId;

        if (estimateId !== previousEstimateId) {
          this.store.dispatch(
            SetCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.all } })
          );
        }
      });
  }

  refreshDrawings(estimateId: string) {
    this.store.dispatch(RefreshDrawings({ estimateId }));
  }

  /** Begin conversion via Trimble.Conversion */
  saveDocumentToConvert(fileName: string, documentToConvert: DocumentToConvert) {
    this.store.dispatch(SaveDocumentToConvert({ fileName, documentToConvert }));
  }

  selectDrawing(drawingId: string) {
    this.store.dispatch(SelectDrawing({ drawingId }));
  }

  clearSelectedDrawing() {
    this.store.dispatch(ClearSelectedDrawing());
  }

  deleteDrawing(drawingId: string) {
    this.store.dispatch(DeleteDrawing({ drawingId }));
  }

  deleteDrawings(drawingIds: string[]) {
    this.store.dispatch(DeleteDrawings({ drawingIds }));
  }

  nextDrawing() {
    this.store.dispatch(NextDrawing());
  }

  previousDrawing() {
    this.store.dispatch(PreviousDrawing());
  }

  selectPreviouslySelectedDrawing() {
    this.store.dispatch(SelectPreviouslySelectedDrawing());
  }

  selectNextSelectedDrawing() {
    this.store.dispatch(SelectNextSelectedDrawing());
  }

  editDrawingName(drawingId: string, newName: string, oldName: string) {
    this.store.dispatch(EditDrawingName({ drawingId, newName, oldName }));
  }

  editDrawingVersionText(drawingId: string, newVersionText: string, oldVersionText: string) {
    this.store.dispatch(EditDrawingVersionText({ drawingId, newVersionText, oldVersionText }));
  }

  editDrawingOrder(drawingId: string, newOrder: number, oldOrder: number) {
    this.store.dispatch(EditDrawingOrder({ id: drawingId, newValue: newOrder, oldValue: oldOrder }));
  }

  editDrawingRotation(drawingId: string, newRotation: any, oldRotation: any) {
    this.store.dispatch(EditDrawingRotation({ drawingId, newRotation, oldRotation }));
  }

  editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string) {
    this.store.dispatch(EditDrawingScale({ drawingId, newScale, oldScaleId }));
  }

  editMultipleDrawingsScale(drawingIds: string[], newScale: Scale) {
    this.store.dispatch(EditMultipleDrawingsScale({ drawingIds, newScale }));
  }

  editDrawingStatus(drawingId: string, newStatus: StatusType, oldStatus: StatusType) {
    this.store.dispatch(EditDrawingStatus({ drawingId, newStatus, oldStatus }));
  }

  createDrawingVersion(originalDrawingId: string, revisedDrawingId: string, revisedDrawingMatrix: TransformMatrix) {
    this.store.dispatch(CreateDrawingVersion({ originalDrawingId, revisedDrawingId, revisedDrawingMatrix }));
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(SaveCalibratedDrawingScale({ calibratedScale }));
  }

  saveLegend(drawingId: string, legend: Legend) {
    this.store.dispatch(SaveLegend({ drawingId, legend }));
  }

  setSelectedDrawingIds(drawingIds: string[]) {
    this.store.dispatch(SelectDrawingIds({ drawingIds }));
  }

  clearSelectedDrawingIds() {
    this.store.dispatch(ClearSelectedDrawingIds());
  }

  getDrawingsWithAnnotations(estimateId: string) {
    this.store.dispatch(GetDrawingsWithAnnotations({ estimateId: estimateId }));
  }

  restoreDrawing(drawingId: string) {
    this.store.dispatch(RestoreDrawing({ drawingId }));
  }

  sortDrawings(sortName: keyof Drawing, sortOrder: 'asc' | 'desc') {
    this.store.dispatch(SortDrawings({ sortName, sortOrder }));
  }

  setDrawingsListFilterText(text: string) {
    this.store.dispatch(SetDrawingsListFilterText({ text }));
  }

  saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean) {
    if (onCopyAnnotations) {
      this.store.dispatch(SaveAndSwapDrawingOverlay({ overlay }));
    } else {
      this.store.dispatch(SaveDrawingOverlay({ overlay }));
    }
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(ReplaceDrawingOverlay({ overlay }));
  }

  updateDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(UpdateDrawingOverlay({ overlay }));
  }

  getDrawingOverlays(estimateId: string) {
    this.store.dispatch(GetDrawingOverlays({ estimateId }));
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    this.store.dispatch(DeleteDrawingOverlay({ drawingOverlayId }));
  }

  setCurrentDrawingsSelection(currentDrawingsSelection: DrawingsSelection) {
    this.store.dispatch(SetCurrentDrawingsSelection({ currentDrawingsSelection }));
  }

  orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix) {
    this.store.dispatch(OrchestrateCopyAnnotationsToNewDrawing({ originalDrawingId, revisedDrawingId, matrix }));
  }
}
