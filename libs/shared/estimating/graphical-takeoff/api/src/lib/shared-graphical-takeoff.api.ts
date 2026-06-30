import { Signal } from '@angular/core';
import { AnnotationGroup, AnnotationGroupType, CountTakeoffAnnotation, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import {
  CanvasTool,
  DrawingViewport,
  FabricWorkspaceAnnotation,
  LeftCanvasPanelContext,
  MultiPageRunInfo,
  RightCanvasPanelData,
  SelectionRectangle,
  SelectionRectangleStatus,
  SelectTakeoffsRequest,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export abstract class SharedGraphicalTakeoffApi {
  /**
   * Emits the current value of the takeoff in progress:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   *
   * If undefined, it means no takeoff is in progress.
   */
  abstract readonly takeoffInProgress$: Observable<TakeoffInProgress>;

  /**
   * Gets the current value of the takeoff in progress:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   *
   * If undefined, it means no takeoff is in progress.
   */
  abstract takeoffInProgress: Signal<TakeoffInProgress>;

  /**
   * When takeoff is in progress, gets quantities of:
   * - measurement being drawing;
   * - or, measurement selected to be linked with takeoff.
   *
   * If undefined, it means no takeoff is in progress or nothing was drawn/selected yet.
   */
  abstract readonly takeoffInProgressQty: Signal<Quantities>;

  /**
   * Emits the ids of the takeoffs which have had their quantities changed or were linked.
   */
  abstract readonly takeoffQtyOrLinkChanged$: Observable<{ takeoffIds: string[] }>;

  /**
   * Emits the current active canvas tool. If defined, it means a tool is active on the canvas.
   */
  abstract readonly canvasTool$: Observable<CanvasTool>;

  /**
   * The current active canvas tool. If defined, it means a tool is active on the canvas.
   */
  abstract readonly canvasTool: Signal<CanvasTool>;

  /**
   * Emits the id of the drawing successfully loaded on the canvas.
   */
  abstract readonly loadedDrawingId$: Observable<string>;
  /**
   * Emits when annotation groups are loaded on the canvas.
   */
  abstract readonly annotationGroupsLoaded$: Observable<void>;

  /**
   * The value indicating if the vertical length is enabled.
   */
  abstract readonly verticalLengthEnabled: Signal<boolean>;

  /**
   * The value indicating if the vertical length is elevation.
   */
  abstract readonly isElevationEnabled: Signal<boolean>;

  /**
   * The value of the vertical length.
   */
  abstract readonly adderOrElevationValue: Signal<number>;

  abstract readonly mergeMode: Signal<boolean>;

  abstract readonly splitMode: Signal<boolean>;

  abstract readonly selectionRectangles: Signal<SelectionRectangle[]>;

  abstract readonly selectionRectangleInProgress: Signal<SelectionRectangle>;

  /**
   * Emits the value of whether migrating company styles is in progress.
   */
  abstract readonly isMigratingCompanyStylesInProgress$: Observable<boolean>;

  /**
   * The value indicating if editing the takeoffs is disabled or enabled.
   */
  abstract readonly takeoffEditingDisabled: Signal<boolean>;

  /**
   * Emits the current value indicating if canvas manager is initialized or not initialized.
   */
  abstract readonly isInitializedCanvasManager$: Observable<boolean>;

  /**
   * The current value indicating if canvas manager is initialized or not initialized.
   */
  abstract readonly isInitializedCanvasManager: Signal<boolean>;

  /**
   * Emits the current value indicating if annotations are hidden or visible.
   */
  abstract readonly areAnnotationsHidden$: Observable<boolean>;

  /**
   * The current value indicating if the annotations are hidden or visible.
   */
  abstract readonly areAnnotationsHidden: Signal<boolean>;

  /**
   * Emits when run was cancelled.
   */
  abstract readonly cancelRunSuccess$: Observable<CancelRunData>;

  /**
   * Emits the current multi page run.
   */
  abstract readonly multiPageRunInfo$: Observable<MultiPageRunInfo>;

  /**
   * The current multi page run.
   */
  abstract readonly multiPageRunInfo: Signal<MultiPageRunInfo>;

  /**
   * Emits the current value indicating if a multi page is in progress or not.
   */
  abstract readonly isMultiPageRunInProgress$: Observable<boolean>;

  /**
   * The current value indicating if a multi page is in progress or not.
   */
  abstract readonly isMultiPageRunInProgress: Signal<boolean>;

  /**
   * Emits the current value indicating whether an automated takeoff commit is in progress.
   */
  abstract readonly autoTakeoffInProgress$: Observable<boolean>;

  /**
   * The current value indicating whether an automated takeoff commit is in progress.
   */
  abstract readonly autoTakeoffInProgress: Signal<boolean>;

  /**
   * The workspace to be created.
   */
  abstract readonly workspaceToCreate: Signal<WorkspaceToCreate>;

  abstract readonly leftCanvasPanelContext: Signal<LeftCanvasPanelContext>;

  /**
   * The currently open right canvas panel. `undefined` if no panel is open.
   */
  abstract readonly rightCanvasPanelData: Signal<RightCanvasPanelData>;

  abstract readonly showAddEndpointPopup: Signal<boolean>;

  abstract readonly isSelectingEndpointOnDrawing: Signal<boolean>;

  abstract readonly isCreatingEndpointOnDrawing: Signal<boolean>;

  /**
   * Sets the active canvas tool.
   *
   * If a different tool is already set, that will be cancelled. The `isExternal` flag will be passed on along with the
   * cancellation. Clients consuming the cancel event can check this flag to determine if the cancellation was
   * initiated by them. Known use cases include:
   * * LiveCount considers actions originating from Accubid to be external. If a cancellation is initiated by Accubid,
   *   LiveCount will not notify Accubid of the cancellation (so as to not have an infinite loop of notifications).
   * * Estimation MEP sets isExternal to true when it does not want to cancel the takeoff in progress.
   */
  abstract setCanvasTool(tool: CanvasTool, isExternal: boolean): void;

  /**
   * Starts a new takeoff process where, depending on the given value for `TakeoffInProgress.isLinkToEstimatingStep`,
   * either:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   */
  abstract startTakeoff(takeoff: TakeoffInProgress): void;

  /**
   * Commits takeoff in progress.
   * `AnnotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$` will emit the annotation groups to save (the new
   * groups being drawn, or the existing group selected to be linked).
   */
  abstract commitTakeoff(): void;

  /**
   * Resets the value of the takeoff in progress, essentially cancelling an in-progress takeoff.
   */
  abstract clearTakeoffInProgress(): void;

  /**
   * @param takeoffIds - The ids of the takeoffs to be selected.
   * @param isExternal If true, will emit that annotation selection is external. This can be used to check if the
   * selection was made by an external system (e.g. desktop application), so that applications do not notify each other
   * in a loop for what is selected.
   */
  abstract selectAnnotationsByTakeoffIds(selectTakeoffsRequest: SelectTakeoffsRequest): void;

  /**
   * @param groupIds - The ids of the annotation groups to be selected.
   * @param isExternal If true, will emit that annotation selection is external. This can be used to check if the
   * selection was made by an external system (e.g. desktop application), so that applications do not notify each other
   * in a loop for what is selected.
   */
  abstract selectAnnotationsByGroupIds(groupIds: string[], isExternal?: boolean): void;

  /**
   * Selects annotations by measurement id
   * @param measurementIds The ids of the measurements to be selected
   * @param drawingId The id of the drawing on which the measurements are to be selected
   * @param isExternal  If true, will emit that annotation selection is external. This can be used to check
   * if the selection was made by an external system (e.g. desktop application), so that applications do not notify each other
   * in a loop for what is selected.
   */
  abstract selectAnnotationsByMeasurementIdsOnDrawing(
    measurementIds: string[],
    drawingId: string,
    isExternal?: boolean
  ): void;

  abstract setMergeMode(mergeMode: boolean): void;

  abstract setSplitMode(splitMode: boolean): void;

  /**
   * Draws the search results on the canvas and then saves them to the service.
   * @param resultsToDraw - The results to be drawn on the canvas.
   */
  abstract drawAndSaveSearchResults(resultsToDraw: ResultsToDraw): void;

   /**
   * Draws the search results on the canvas but not save them to the service.
   * @param resultsToDraw - The results to be drawn on the canvas.
   */
  abstract drawSearchResults(resultsToDraw: ResultsToDraw): AnnotationGroup[];

   /**
   * Emits once when search results have been drawn and annotation groups are ready for designation.
   */
  abstract readonly searchResultsReadyForDesignation$: Observable<{ annotationGroups: TakeoffAnnotationGroup[] }>;

  /**
   * @param countableAnnotations - The countable annotations for which to get the existing counts.
   * @returns The counts in pattern coords  for the given countable annotations.
   */
  abstract getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]>;

  /**
   * Cancels any ongoing run. This will reset the active tool and emit an cancel run callback.
   *
   * The `isExternal` flag will be passed on along with the
   * cancellation. Clients consuming the cancel event can check this flag to determine if the cancellation was
   * initiated by them. Known use cases include:
   * * LiveCount considers actions originating from Accubid to be external. If a cancellation is initiated by Accubid,
   *   LiveCount will not notify Accubid of the cancellation (so as to not have an infinite loop of notifications).
   * * Estimation MEP sets isExternal to true when it does not want to cancel the takeoff in progress.
   */
  abstract cancelRun(isExternal: boolean): void;

  /**
   * Enable takeoff editing.p
   */
  abstract enableTakeoffEditing(): void;

  /**
   * Disable takeoff editing.
   */
  abstract disableTakeoffEditing(): void;

  abstract setNextDrawingViewport(nextDrawingViewport: DrawingViewport): void;

  /**
   * Resets the workspace to create.
   */
  abstract resetWorkspaceToCreate(): void;

  abstract toggleLeftCanvasPanel(leftCanvasPanelContext: LeftCanvasPanelContext): void;

  /**
   * Use this to display a component in the right canvas panel. Only one such component can be displayed at a time.
   * If a component is already displayed, this will close it.
   */
  abstract setRightCanvasPanel(rightCanvasPanelData: RightCanvasPanelData): void;

  /**
   * Use this to close the right canvas panel.
   * @param idOfPanelToClose The id of the panel to close. If provided, it will only close it if this specific
   * panel, otherwise it will close any open panel.
   */
  abstract closeRightCanvasPanel(idOfPanelToClose?: string): void;

  abstract exportDrawings(drawingIds: string[], options: ExportDrawingOptions): Promise<void>;

  abstract exportDrawingsAsFiles(drawingIds: string[], options: ExportDrawingOptions): Promise<File[]>;

  abstract cancelSelectionRectangle(rectangleId: string): void;

  abstract cancelAllSelectionRectangles(): void;

  abstract updateSelectionRectangleStatus(
    status: SelectionRectangleStatus,
    rectangleId: string,
    text?: string,
    itemId?: string
  ): void;

  abstract setShowAddEndpointPopup(show: boolean): void;

  /**
   * Highlights an annotation group on the canvas by drawing an outline around it.
   * Used for hover interactions where the annotation group should be temporarily highlighted without selection.
   *
   * @param id - The id or multi-page id of the annotation group to highlight
   */
  abstract highlightAnnotationGroupOnHover(id: string): void;

  /**
   * Clears any annotation group highlight that was drawn on the canvas.
   */
  abstract clearAnnotationGroupHighlight(): void;

  /**
   * Cancels the canvas mode in which the user can select an endpoint on the drawing.
   */
  abstract cancelSelectEndpointMode(): void;

  abstract cancelCreateEndpointOnDrawing(): void;

  /**
   * The value indicating if the search text popup is visible.
   */
  abstract isSearchTextVisible: Signal<boolean>;

  /**
   * Toggles the visibility of the search text popup.
   */
  abstract toggleSearchText(): void;

  /**
   * The OCR search result highlights to render on the canvas.
   * Each entry corresponds to one matching OCR element in the current drawing.
   */
  abstract readonly textSearchHighlights: Signal<TextSearchHighlight[]>;

  /**
   * The zero-based index of the currently active (orange) highlight within `textSearchHighlights`.
   * -1 means no active highlight.
   */
  abstract readonly activeTextHighlightIndex: Signal<number>;

  /**
   * Applies OCR search result highlights on the canvas for the current drawing.
   * All highlights are rendered in yellow; the one at `activeIndex` is rendered in orange.
   *
   * @param highlights - The bounding-box regions to highlight.
   * @param activeIndex - Zero-based index of the active highlight (-1 for none).
   */
  abstract highlightTextSearchResults(highlights: TextSearchHighlight[], activeIndex: number): void;

  /**
   * Removes all OCR search highlights from the canvas.
   */
  abstract clearTextSearchHighlights(): void;

  /**
   * Resolves a workspace label from pattern coordinates.
   * Returns undefined when no workspace contains the point.
   */
  abstract getWorkspaceLabelByPatternCoords(patternX: number, patternY: number): string | undefined;

  /**
   * Closes the search text popup if visible, clears all OCR highlights.
   * No-op if search text is not visible.
   */
  abstract closeSearchText(): void;

  /**
   * Removes the overlay image from the canvas, if it exists.
   */
  abstract removeOverlayImage(): void;
}

/**
 * Represents the screen coordinates of a single OCR text match to be highlighted on the canvas.
 */
export interface TextSearchHighlight {
  /** [x1, y1, x2, y2, x3, y3, x4, y4] bounding box of the matched OCR element. */
  boundingBox: [number, number, number, number, number, number, number, number];
  /** Page number within the drawing on which the element appears. */
  pageNumber: number;
}

/**
 * Describes an in-progress takeoff to be performed by the user by either drawing a new annotation group or selecting
 * an existing one.
 */
export interface TakeoffInProgress {
  /**
   * The takeoff id represents the link between an annotation group and a graphical takeoff item.
   */
  takeoffId: string;

  /**
   * Description of the graphical takeoff item to set on the annotation group.
   */
  itemDescription: string;

  /**
   * The type of annotation group to link to or draw.
   */
  annotationGroupType:
    | AnnotationGroupType.lengthTakeoff
    | AnnotationGroupType.manualCountTakeoff
    | AnnotationGroupType.areaTakeoff;

  /**
   * If set to:
   * - `true`, the user is in the process of selecting an existing annotation group to be linked with takeoff;
   * - `false`, a takeoff annotation tool is active for the user to draw a new annotation group.
   */
  isLinkToEstimatingStep: boolean;

  /**
   * Value controls how the takeoff is presented in the user interface. When set to:
   * - `'primary'`, it's assumed the *graphical* part of the takeoff is the primary action the user wants to take;
   * - `'secondary'`, it's assumed the user is in a workflow where another part of the UI may show the primary action (in Estimation MEP this would be the takeoff panel when creating new takeoff).
   *
   * | presentation | "Select existing" shows primary link button | "Select existing" commit from context menu |
   * | ------------ | ------------------------------------------- | ------------------------------------------ |
   * | primary      | yes                                         | no                                         |
   * | secondary    | no                                          | yes                                        |
   */
  presentation: 'primary' | 'secondary' | 'none';
}

export interface CancelRunData {
  isExternal?: boolean;
  groupId?: string;
}

export interface WorkspaceToCreate {
  workspace: FabricWorkspaceAnnotation;
  saveCallback: (detailScale?: any) => void;
  cancelCallback: () => void;
}

export interface ExportDrawingOptions {
  includeHorizontalLengths?: boolean;
  includeVerticalLengths?: boolean;
  includeLegend?: boolean;
}
