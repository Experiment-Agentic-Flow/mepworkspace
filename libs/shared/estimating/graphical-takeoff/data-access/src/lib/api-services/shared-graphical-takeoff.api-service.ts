import { computed, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import {
  ExportDrawingOptions,
  SharedGraphicalTakeoffApi,
  TakeoffInProgress,
  TextSearchHighlight,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  DrawingViewport,
  LeftCanvasPanelContext,
  RightCanvasPanelData,
  SelectionRectangleStatus,
  SelectTakeoffsRequest,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { map } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import WorkspaceUtil from '../framework/core/utilities.workspace';
import { DrawingCompareManager } from '../framework/drawing-compare/drawing-compare.manager';
import { ExportService } from '../services/export.service';
import { SelectionRectangleService } from '../services/selection-rectangle.service';
import { TextSearchHighlightService } from '../services/text-search-highlight.service';
import { CanvasManager } from '../framework/canvas-manager';

/**
 * Implements the `SharedGraphicalTakeoffApi` interface that provides access to shared graphical takeoff related state
 * and operations.
 *
 * IMPORTANT: This class is responsible for satisfying the `SharedGraphicalTakeoffApi`. It is not intended to be used
 * directly. Consumers should instead inject the `SharedGraphicalTakeoffApi` abstract class.
 */
@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffApiService implements SharedGraphicalTakeoffApi {
  takeoffInProgress$ = this.sharedGraphicalTakeoffFacade.takeoffInProgress$;
  takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress;

  private readonly currentAnnotation = toSignal(this.annotationsApi.currentAnnotation$);
  readonly takeoffInProgressQty = computed(() => {
    const takeoffInProgress = this.takeoffInProgress();
    if (!takeoffInProgress) {
      return undefined;
    }

    let group: AnnotationGroup;
    if (takeoffInProgress.isLinkToEstimatingStep) {
      group = this.annotationsApi.selectedAnnotationGroups()[0];
    } else if (this.currentAnnotation()) {
      group = this.currentAnnotation();
    } else if (this.isMultiPageRunInProgress()) {
      const { multiPageId } = this.multiPageRunInfo();
      const pendingGroups = Object.values(this.pendingGroups());
      const matchingGroups = pendingGroups.filter((g) => 'multiPageId' in g && g.multiPageId === multiPageId);
      // Use the last matching group — it is the most recently added page and contains
      // the up-to-date allCounts with accumulated quantities from all prior pages.
      group = matchingGroups[matchingGroups.length - 1];
    }

    if (!group?.annotations) {
      return undefined;
    }

    return this.annotationQuantityProcessor.getMeasurementQuantities(group);
  });

  takeoffQtyOrLinkChanged$ = this.sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$;

  readonly canvasTool$ = this.sharedGraphicalTakeoffFacade.canvasTool$;
  readonly canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool;

  loadedDrawingId$ = this.sharedGraphicalTakeoffFacade.loadedDrawingId$;

  annotationGroupsLoaded$ = this.sharedGraphicalTakeoffFacade.annotationGroupsLoaded$.pipe(map(() => undefined));

  verticalLengthEnabled = this.sharedGraphicalTakeoffFacade.verticalLengthEnabled;

  adderOrElevationValue = this.sharedGraphicalTakeoffFacade.adderOrElevationValue;

  isElevationEnabled = this.sharedGraphicalTakeoffFacade.isElevationEnabled;

  mergeMode = this.sharedGraphicalTakeoffFacade.mergeMode;

  splitMode = this.sharedGraphicalTakeoffFacade.splitMode;

  selectionRectangles = this.sharedGraphicalTakeoffFacade.selectionRectangles;

  selectionRectangleInProgress$ = this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress$;
  selectionRectangleInProgress = this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress;

  isMigratingCompanyStylesInProgress$ = this.sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$;

  takeoffEditingDisabled = this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled;

  isInitializedCanvasManager$ = this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager$;
  isInitializedCanvasManager = this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager;

  areAnnotationsHidden$ = this.sharedGraphicalTakeoffFacade.areAnnotationsHidden$;
  areAnnotationsHidden = this.sharedGraphicalTakeoffFacade.areAnnotationsHidden;

  cancelRunSuccess$ = this.sharedGraphicalTakeoffFacade.cancelRunSuccess$;

  multiPageRunInfo$ = this.sharedGraphicalTakeoffFacade.multiPageRunInfo$;
  multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo;

  isMultiPageRunInProgress$ = this.sharedGraphicalTakeoffFacade.isMultiPageRunInProgress$;
  isMultiPageRunInProgress = this.sharedGraphicalTakeoffFacade.isMultiPageRunInProgress;

  autoTakeoffInProgress$ = this.sharedGraphicalTakeoffFacade.autoTakeoffInProgress$;
  autoTakeoffInProgress = this.sharedGraphicalTakeoffFacade.autoTakeoffInProgress;

  readonly searchResultsReadyForDesignation$ = this.sharedGraphicalTakeoffFacade.searchResultsReadyForDesignation$;

  pendingGroups = this.annotationsApi.pendingAnnotationGroups;

  workspaceToCreate = this.sharedGraphicalTakeoffFacade.workspaceToCreate;

  readonly leftCanvasPanelContext = this.sharedGraphicalTakeoffFacade.leftCanvasPanelContext;

  readonly rightCanvasPanelData = this.sharedGraphicalTakeoffFacade.rightCanvasPanelData;

  readonly showAddEndpointPopup = this.sharedGraphicalTakeoffFacade.showAddEndpointPopup;

  readonly isSelectingEndpointOnDrawing = this.sharedGraphicalTakeoffFacade.isSelectingEndpointOnDrawing;

  readonly isCreatingEndpointOnDrawing = this.sharedGraphicalTakeoffFacade.isCreatingEndpointOnDrawing;

  readonly isSearchTextVisible = this.sharedGraphicalTakeoffFacade.isSearchTextVisible;

  readonly textSearchHighlights = this.sharedGraphicalTakeoffFacade.textSearchHighlights;

  readonly activeTextHighlightIndex = this.sharedGraphicalTakeoffFacade.activeTextHighlightIndex;

  constructor(
    private annotationsApi: AnnotationsApi,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private exportService: ExportService,
    private selectionRectangleService: SelectionRectangleService,
    // Injected to trigger instantiation — its internal effect() draws text-search highlights on the canvas.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private textSearchHighlightService: TextSearchHighlightService,
    private drawingCompareManager: DrawingCompareManager,
    private workspaceUtil: WorkspaceUtil,
    private canvasManager: CanvasManager
  ) {}

  setCanvasTool(tool: CanvasTool, isExternal: boolean): void {
    this.sharedGraphicalTakeoffFacade.setCanvasTool(tool, isExternal);
  }

  startTakeoff(takeoff: TakeoffInProgress): void {
    this.sharedGraphicalTakeoffFacade.startTakeoff(takeoff);
  }

  commitTakeoff(): void {
    this.sharedGraphicalTakeoffFacade.commit();
  }

  clearTakeoffInProgress(): void {
    this.sharedGraphicalTakeoffFacade.clearTakeoffInProgress();
  }

  selectAnnotationsByTakeoffIds(selectTakeoffsRequest: SelectTakeoffsRequest): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds(selectTakeoffsRequest);
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds(groupIds, isExternal);
  }

  selectAnnotationsByMeasurementIdsOnDrawing(measurementIds: string[], drawingId: string, isExternal?: boolean): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing(measurementIds, drawingId, isExternal);
  }

  highlightAnnotationGroupOnHover(id: string): void {
    this.sharedGraphicalTakeoffFacade.highlightAnnotationGroupOnHover(id);
  }

  clearAnnotationGroupHighlight(): void {
    this.sharedGraphicalTakeoffFacade.clearAnnotationGroupHighlight();
  }

  setMergeMode(mergeMode: boolean): void {
    this.sharedGraphicalTakeoffFacade.setMergeMode(mergeMode);
  }

  setSplitMode(splitMode: boolean): void {
    this.sharedGraphicalTakeoffFacade.setSplitMode(splitMode);
  }

  drawAndSaveSearchResults(resultsToDraw: ResultsToDraw): void {
    this.sharedGraphicalTakeoffFacade.drawAndSaveSearchResults(resultsToDraw);
  }

  getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]> {
    return this.sharedGraphicalTakeoffFacade.getExistingCounts(countableAnnotations);
  }

  cancelRun(isExternal: boolean): void {
    this.sharedGraphicalTakeoffFacade.cancelRun(isExternal);
  }

  enableTakeoffEditing(): void {
    this.sharedGraphicalTakeoffFacade.enableTakeoffEditing();
  }

  disableTakeoffEditing(): void {
    this.sharedGraphicalTakeoffFacade.disableTakeoffEditing();
  }

  setNextDrawingViewport(nextDrawingViewport: DrawingViewport): void {
    this.sharedGraphicalTakeoffFacade.setNextDrawingViewport(nextDrawingViewport);
  }

  resetWorkspaceToCreate(): void {
    this.sharedGraphicalTakeoffFacade.resetWorkspaceToCreate();
  }

  toggleLeftCanvasPanel(leftCanvasPanelContext: LeftCanvasPanelContext): void {
    this.sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel(leftCanvasPanelContext);
  }

  setRightCanvasPanel(rightCanvasPanelData: RightCanvasPanelData): void {
    this.sharedGraphicalTakeoffFacade.setRightCanvasPanel(rightCanvasPanelData);
  }

  closeRightCanvasPanel(idOfPanelToClose?: string): void {
    this.sharedGraphicalTakeoffFacade.closeRightCanvasPanel(idOfPanelToClose);
  }

  exportDrawings(drawingIds: string[], options: ExportDrawingOptions): Promise<void> {
    return this.exportService.exportDrawings(drawingIds, options);
  }

  exportDrawingsAsFiles(drawingIds: string[], options: ExportDrawingOptions): Promise<File[]> {
    return this.exportService.exportDrawingsAsFiles(drawingIds, options);
  }

  cancelSelectionRectangle(rectangleId: string): void {
    this.selectionRectangleService.cancelSelectionRectangle(rectangleId);
  }

  cancelAllSelectionRectangles(): void {
    this.selectionRectangleService.cancelAllSelectionRectangles();
  }

  updateSelectionRectangleStatus(
    status: SelectionRectangleStatus,
    rectangleId: string,
    text?: string,
    itemId?: string
  ): void {
    this.sharedGraphicalTakeoffFacade.updateSelectionRectangleStatus(status, rectangleId, text, itemId);
  }

  setShowAddEndpointPopup(show: boolean): void {
    this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(show);
  }

  cancelSelectEndpointMode(): void {
    this.sharedGraphicalTakeoffFacade.cancelSelectEndpointMode();
  }

  cancelCreateEndpointOnDrawing() {
    this.sharedGraphicalTakeoffFacade.cancelCreateEndpointOnDrawing();
  }

  toggleSearchText(): void {
    this.sharedGraphicalTakeoffFacade.toggleSearchText();
  }

  closeSearchText(): void {
    this.sharedGraphicalTakeoffFacade.closeSearchText();
  }

  highlightTextSearchResults(highlights: TextSearchHighlight[], activeIndex: number): void {
    this.sharedGraphicalTakeoffFacade.highlightTextSearchResults(highlights, activeIndex);
  }

  clearTextSearchHighlights(): void {
    this.sharedGraphicalTakeoffFacade.clearTextSearchHighlights();
  }

  getWorkspaceLabelByPatternCoords(patternX: number, patternY: number): string | undefined {
    return this.workspaceUtil.getWorkspaceByPatternPoint(patternX, patternY)?.label;
  }

  removeOverlayImage(): void {
    this.drawingCompareManager.removeOverlayImage();
  }

  drawSearchResults(resultsToDraw: ResultsToDraw): AnnotationGroup[] {
    return this.canvasManager.drawSearchResults(resultsToDraw);
  }

}
