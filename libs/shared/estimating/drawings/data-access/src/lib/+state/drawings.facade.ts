import { computed, Injectable, Signal, signal, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands, DrawingsConfigService, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingPatch,
  DrawingsSelection,
  DrawingsSelectionOptions,
  Legend,
  FileCountResult,
  FileBoundingBoxResult,
  FileSearchMatch,
  RenameDrawingContext,
  RunScaleDetectionOption,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, firstValueFrom, Observable } from 'rxjs';
import { delay, filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  clearSelectedDrawing,
  clearSelectedDrawingIds,
  convertDrawings,
  deleteDrawing,
  deleteDrawingOverlay,
  deleteDrawings,
  dismissFailedConversionSummary,
  editDrawingMatrix,
  editDrawingNameAndNumber,
  editDrawingRotation,
  editDrawingScale,
  editDrawingStatus,
  editDrawingVersionText,
  editMultipleDrawingsScale,
  getDrawingOverlays,
  getDrawingsWithAnnotations,
  loadDrawings,
  nextDrawing,
  patchDrawing,
  previousDrawing,
  realignDrawingOverlay,
  refreshDrawings,
  replaceDrawingOverlay,
  resetDrawingsConverted,
  resetTotalDrawingsToConvert,
  restoreDrawing,
  saveAndSwapDrawingOverlay,
  saveCalibratedDrawingScale,
  saveDocumentToConvert,
  saveDrawingOverlay,
  saveLegend,
  scaleChange,
  selectDrawing,
  selectDrawingIds,
  selectNextSelectedDrawing,
  selectPreviouslySelectedDrawing,
  setCurrentDrawingsSelection,
  setDrawingsAutoRenameCheckbox,
  setDrawingsListFilterText,
  setRenameDrawingContext,
  setScaleDetectionVerified,
  sortDrawings,
  updateDrawingOverlay,
} from './drawings.actions';
import { drawingsQuery } from './drawings.selectors';
import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';

@Injectable({
  providedIn: 'root',
})
export class DrawingsFacade {
  private readonly _isScaleChangeInProgress = signal(false);
  readonly isScaleChangeInProgress: Signal<boolean> = this._isScaleChangeInProgress.asReadonly();
  private readonly store = inject(Store) as Store<any>;
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly trimbleConversionService = inject(TrimbleConversionService);
  private readonly sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);
  private readonly actions$ = inject(Actions);
  private readonly drawingsConfigService = inject(DrawingsConfigService);

  private readonly _init = (() => {
    this.actions$
      .pipe(ofType(scaleChange), delay(200), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(true));

    this.actions$
      .pipe(ofType(DrawingCommands.syncScaleChange), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(false));

    this.actions$
      .pipe(ofType(DrawingCommands.revertScaleChange), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(false));
  })();

  private readonly extractTitleBlock = this.sharedGraphicalTakeoffFeatures.aiRename;
  private readonly optOutExtractTitleBlock = this.featureFlagsApi.getFlagStatus(
    'TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo_OptOut'
  );

  readonly runTitleBlockExtraction = computed(() => {
    return this.extractTitleBlock() && !this.optOutExtractTitleBlock();
  });

  readonly isTextSearchEnabled = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_TextSearch');

  drawingsRealigned$ = this.store.select(drawingsQuery.getDrawingsRealigned);

  selectedDrawing$ = this.store.select(drawingsQuery.getSelectedDrawing);

  selectedDrawing = toSignal(this.selectedDrawing$);

  isDigitalDrawing$ = this.store.select(drawingsQuery.getIsDigitalDrawing);

  activeDrawingScale$ = this.store.select(drawingsQuery.getActiveDrawingScale);

  allCalibratedDrawingScales$ = this.store.select(drawingsQuery.getAllCalibratedDrawingScales);

  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  readonly isAutoRenameEnabled = this.store.selectSignal(drawingsQuery.getIsAutoRenameEnabled);

  allActiveDrawings$ = combineLatest([
    this.store.select(drawingsQuery.getAllActiveDrawings),
    this.estimatesApi.selectedEstimateId$,
  ]).pipe(
    map(([drawings, estId]) => {
      return drawings.filter((drawing) => drawing.estimateId === estId);
    })
  );
  allActiveDrawings = toSignal(this.allActiveDrawings$);

  allActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getAllActiveAndInactiveDrawings).pipe(
    withLatestFrom(this.estimatesApi.selectedEstimateId$),
    map(([drawings, estId]) => {
      return drawings.filter((drawing) => drawing.estimateId === estId);
    })
  );

  convertingDrawings$ = this.store.select(drawingsQuery.getConvertingDrawings).pipe(
    withLatestFrom(this.estimatesApi.selectedEstimateId$),
    map(([conversions, estId]) => {
      return conversions ? conversions.filter((drawing) => drawing.estimateId === estId) : [];
    })
  );
  convertingDrawings = toSignal(this.convertingDrawings$);

  selectedDrawingIds$ = this.store.select(drawingsQuery.getSelectedDrawingIds);

  busy$ = this.store.select(drawingsQuery.getBusy);

  isLoadDrawingsWithAnnotationsSuccess$ = this.store.select(drawingsQuery.getLoadDrawingsWithAnnotationsSuccess);

  activeSort$ = this.store.select(drawingsQuery.getActiveSort);

  drawingsListFilterText$ = this.store.select(drawingsQuery.getDrawingsListFilterText);

  renameContext$ = this.store.select(drawingsQuery.getRenameContext);

  drawingOverlays$ = this.store.select(drawingsQuery.getDrawingOverlayList);

  currentDrawingsSelection$ = this.store.select(drawingsQuery.getCurrentDrawingsSelection);

  currentActiveDrawings$ = this.store.select(drawingsQuery.getCurrentActiveDrawings);

  currentActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getCurrentActiveAndInactiveDrawings);
  currentActiveAndInactiveDrawings = toSignal(this.currentActiveAndInactiveDrawings$);

  activeDrawingsFilesAndFolders$ = this.store.select(drawingsQuery.getActiveDrawingsFilesAndFolders);

  totalDrawingsToConvert$ = this.store.select(drawingsQuery.getTotalDrawingsToConvert);

  drawingsConverted$ = this.store.select(drawingsQuery.getDrawingsConverted);

  activeAndInactiveDrawingsFilesAndFolders$ = this.store.select(
    drawingsQuery.getActiveAndInactiveDrawingsFilesAndFolders
  );

  unmanagedActiveDrawings$ = this.store.select(drawingsQuery.getUnmanagedActiveDrawings);

  unmanagedActiveAndInactiveDrawings$ = this.store.select(drawingsQuery.getUnmanagedActiveAndInactiveDrawings);

  get showSpinnerDuringScaleChange(): boolean {
    return this.drawingsConfigService.showSpinnerDuringScaleChange;
  }

  /** Upload drawing files for conversion via Trimble.Conversion */
  uploadDrawings(
    files: { blob: Blob; fileName: string; connectFileId: string | Promise<string> }[],
    options: {
      estimateId: string,
      autoRenameDrawings: boolean,
      autoRenamePrefix?: string,
      autoRenameSuffix?: string,
      storeFileTextData?: boolean
    }
  ) {
    this.store.dispatch(resetDrawingsConverted());
    this.store.dispatch(
      convertDrawings({
        totalDrawingsToConvert: files.length,
      })
    );

    return this.trimbleConversionService.uploadFiles(files, async (fileName, documentId, connectFileId) => {
      const resolvedConnectFileId = await connectFileId;

      const runScaleDetection = await firstValueFrom(
        this.estimatesApi.selectedEstimate$.pipe(
          map((estimate) => {
            if (!this.sharedGraphicalTakeoffFeatures.aiScales()) {
              return RunScaleDetectionOption.No;
            }

            return estimate?.measurementSystem === MeasurementSystem.MetricScale
              ? RunScaleDetectionOption.YesMetric
              : RunScaleDetectionOption.YesImperial;
          })
        )
      );

      this.saveDocumentToConvert(fileName, {
        estimateId: options.estimateId,
        connectFileId: resolvedConnectFileId,
        documentId,
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: runScaleDetection,
        runTitleBlockExtraction: options.autoRenameDrawings,
        autoRenamePrefix: options.autoRenameDrawings ? options.autoRenamePrefix : undefined,
        autoRenameSuffix: options.autoRenameDrawings ? options.autoRenameSuffix : undefined,
        storeFileTextData: options.storeFileTextData,
      });
    });
  }

  loadAll(estimateId: string) {
    this.store
      .select(drawingsQuery.getAllActiveDrawings)
      .pipe(take(1))
      .subscribe((allDrawings) => {
        this.store.dispatch(loadDrawings({ estimateId }));

        const previousEstimateId = allDrawings[0]?.estimateId;

        if (estimateId !== previousEstimateId) {
          this.store.dispatch(
            setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.all } })
          );
        }
      });
  }

  refreshDrawings(estimateId: string) {
    this.store.dispatch(refreshDrawings({ estimateId }));
  }

  /** Begin conversion via Trimble.Conversion */
  saveDocumentToConvert(fileName: string, documentToConvert: DocumentToConvert) {
    this.store.dispatch(saveDocumentToConvert({ fileName, documentToConvert }));
  }

  selectDrawing(drawingId: string) {
    this.store.dispatch(selectDrawing({ drawingId }));
  }

  clearSelectedDrawing() {
    this.store.dispatch(clearSelectedDrawing());
  }

  deleteDrawing(drawingId: string) {
    this.store.dispatch(deleteDrawing({ drawingId }));
  }

  deleteDrawings(drawingIds: string[]) {
    this.store.dispatch(deleteDrawings({ drawingIds }));
  }

  nextDrawing() {
    this.store.dispatch(nextDrawing());
  }

  previousDrawing() {
    this.store.dispatch(previousDrawing());
  }

  selectPreviouslySelectedDrawing() {
    this.store.dispatch(selectPreviouslySelectedDrawing());
  }

  selectNextSelectedDrawing() {
    this.store.dispatch(selectNextSelectedDrawing());
  }

  patchDrawing(drawingId: string, patch: DrawingPatch) {
    this.store.dispatch(
      patchDrawing({
        drawingId,
        patch,
      })
    );
  }

  editDrawingMatrix(drawingId: string, matrix: TransformMatrix) {
    this.store.dispatch(editDrawingMatrix({ drawingId, matrix }));
  }

  editDrawingNameAndNumber(
    drawingId: string,
    newName: string,
    oldName: string,
    newNumberText: string,
    oldNumberText: string
  ) {
    this.store.dispatch(editDrawingNameAndNumber({ drawingId, newName, oldName, newNumberText, oldNumberText }));
  }

  editDrawingVersionText(drawingId: string, newVersionText: string, oldVersionText: string) {
    this.store.dispatch(editDrawingVersionText({ drawingId, newVersionText, oldVersionText }));
  }

  editDrawingRotation(drawingId: string, newRotation: any, oldRotation: any) {
    this.store.dispatch(editDrawingRotation({ drawingId, newRotation, oldRotation }));
  }

  editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string) {
    this.store.dispatch(editDrawingScale({ drawingId, newScale, oldScaleId }));
  }

  setScaleDetectionVerified(drawingId: string, status: boolean) {
    this.store.dispatch(setScaleDetectionVerified({ drawingId, status }));
  }

  editMultipleDrawingsScale(drawingIds: string[], newScale: Scale) {
    this.store.dispatch(editMultipleDrawingsScale({ drawingIds, newScale }));
  }

  editDrawingStatus(drawingId: string, newStatus: StatusType, oldStatus: StatusType) {
    this.store.dispatch(editDrawingStatus({ drawingId, newStatus, oldStatus }));
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(saveCalibratedDrawingScale({ calibratedScale }));
  }

  saveLegend(drawingId: string, legend: Legend) {
    this.store.dispatch(saveLegend({ drawingId, legend }));
  }

  setSelectedDrawingIds(drawingIds: string[]) {
    this.store.dispatch(selectDrawingIds({ drawingIds }));
  }

  clearSelectedDrawingIds() {
    this.store.dispatch(clearSelectedDrawingIds());
  }

  getDrawingsWithAnnotations(estimateId: string) {
    this.store.dispatch(getDrawingsWithAnnotations({ estimateId: estimateId }));
  }

  restoreDrawing(drawingId: string, warningMessage?: string) {
    this.store.dispatch(restoreDrawing({ drawingId, warningMessage }));
  }

  sortDrawings(sortOptions: { sortBy: keyof Drawing; sortOrder: 'asc' | 'desc' }[]) {
    this.store.dispatch(sortDrawings({ sortOptions }));
  }

  setDrawingsListFilterText(text: string) {
    this.store.dispatch(setDrawingsListFilterText({ text }));
  }

  setRenameDrawingContext(context: RenameDrawingContext) {
    this.store.dispatch(setRenameDrawingContext({ context }));
  }

  saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean) {
    if (onCopyAnnotations) {
      this.store.dispatch(saveAndSwapDrawingOverlay({ overlay }));
    } else {
      this.store.dispatch(saveDrawingOverlay({ overlay }));
    }
  }

  realignDrawingOverlay(overlay: Partial<DrawingOverlay>) {
    this.store.dispatch(realignDrawingOverlay({ overlay }));
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(replaceDrawingOverlay({ overlay }));
  }

  updateDrawingOverlay(overlay: DrawingOverlay) {
    this.store.dispatch(updateDrawingOverlay({ overlay }));
  }

  getDrawingOverlays(estimateId: string) {
    this.store.dispatch(getDrawingOverlays({ estimateId }));
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    this.store.dispatch(deleteDrawingOverlay({ drawingOverlayId }));
  }

  setCurrentDrawingsSelection(currentDrawingsSelection: DrawingsSelection) {
    this.store.dispatch(setCurrentDrawingsSelection({ currentDrawingsSelection }));
  }

  resetTotalDrawingsToConvert() {
    this.store.dispatch(resetTotalDrawingsToConvert());
  }

  resetDrawingsConverted() {
    this.store.dispatch(resetDrawingsConverted());
  }

  dismissFailedConversionSummary() {
    this.store.dispatch(dismissFailedConversionSummary());
  }

  scaleChange(newScale: Scale, drawing: Drawing, scaleMultiplier: number) {
    this.store.dispatch(scaleChange({ newScale, drawing, scaleMultiplier }));
  }

  drawingsPageInitialized(estimateId: string) {
    this.store.dispatch(DrawingsEvents.drawingsPageInitialized({ estimateId }));
  }

  drawingsPageDestroyed(estimateId: string) {
    this.store.dispatch(DrawingsEvents.drawingsPageDestroyed({ estimateId }));
  }

  setDrawingsAutoRenameCheckbox(isAutoRenameEnabled: boolean) {
    this.store.dispatch(setDrawingsAutoRenameCheckbox({ isAutoRenameEnabled }));
  }

  /**
   * Dispatches an OCR text search for the given drawing file key, waits for the result,
   * and returns an observable that emits the matched bounding boxes.
   *
   * @param drawingId  Client-side drawing id (for state correlation).
   * @param fileKey    Drawing.pngPath — the key used to query the OCR search endpoint.
   * @param query      Text to search for.
   */
  searchDrawing(drawingId: string, fileKey: string, query: string): Observable<FileSearchMatch[]> {
    this.store.dispatch(TextSearchActions.searchDrawing({ drawingId, fileKey, query }));
    return this.store.select(drawingsQuery.getTextSearchStatus).pipe(
      filter((status) => status === 'success' || status === 'failure'),
      take(1),
      withLatestFrom(this.store.select(drawingsQuery.getTextSearchMatches)),
      map(([status, matches]) => {
        if (status === 'failure') {
          throw new Error('OCR search failed');
        }
        return matches;
      })
    );
  }

  clearTextSearch(): void {
    this.store.dispatch(TextSearchActions.clearTextSearch());
  }

  /**
   * Dispatches a count search across all drawings in the currently selected estimate,
   * waits for the result, and returns an observable that emits per-drawing match counts.
   *
   * @param query  Text to search for.
   */
  countAllDrawings(query: string): Observable<FileCountResult[]> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      take(1),
      switchMap((estimateId) => {
        this.store.dispatch(AllDrawingsTextSearchActions.countAllDrawings({ estimateId, query }));
        return this.store.select(drawingsQuery.getAllDrawingsTextSearchCountStatus).pipe(
          filter((status) => status === 'success' || status === 'failure'),
          take(1),
          withLatestFrom(this.store.select(drawingsQuery.getAllDrawingsTextSearchCounts)),
          map(([status, counts]) => {
            if (status === 'failure') {
              throw new Error('OCR all-drawings count search failed');
            }
            return counts;
          })
        );
      })
    );
  }

  /**
   * Dispatches a boundingBox search across all drawings in the currently selected estimate,
   * waits for the result, and returns an observable that emits all matching bounding boxes.
   *
   * @param query  Text to search for.
   */
  searchAllDrawings(query: string): Observable<FileBoundingBoxResult[]> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      take(1),
      switchMap((estimateId) => {
        this.store.dispatch(AllDrawingsTextSearchActions.searchAllDrawings({ estimateId, query }));
        return this.store.select(drawingsQuery.getAllDrawingsTextSearchStatus).pipe(
          filter((status) => status === 'success' || status === 'failure'),
          take(1),
          withLatestFrom(this.store.select(drawingsQuery.getAllDrawingsTextSearchResults)),
          map(([status, results]) => {
            if (status === 'failure') {
              throw new Error('OCR all-drawings bounding box search failed');
            }
            return results;
          })
        );
      })
    );
  }

  clearAllDrawingsTextSearch(): void {
    this.store.dispatch(AllDrawingsTextSearchActions.clearAllDrawingsTextSearch());
  }
}
