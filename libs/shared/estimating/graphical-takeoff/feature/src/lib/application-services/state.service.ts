import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract activeDrawingScale$: Observable<Scale>;
  abstract activeDrawingSearches$: Observable<SearchResult[]>;
  abstract activeLayerId$: Observable<string>;
  abstract activeStyleId$: Observable<string>;
  abstract allActiveDrawings$: Observable<Drawing[]>;
  abstract allLayers$: Observable<LayerNode[]>;
  abstract canBranchLengthTakeoff$: Observable<boolean>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract currentAdderOrElevationValue$: Observable<number>;
  abstract currentActiveDrawings$: Observable<Drawing[]>;
  abstract currentDrawingScale$: Observable<any>;
  abstract drawingOverlays$: Observable<DrawingOverlay[]>;
  abstract drawingsListFilterText$: Observable<string>;
  abstract enableAddersElevation$: Observable<boolean>;
  abstract enableAreaTool$: Observable<boolean>;
  abstract enableAutoCountTool$: Observable<boolean>;
  abstract enableAddImageTool$: Observable<boolean>;
  abstract enableDebugTool$: Observable<boolean>;
  abstract enableMergeSplitAnnotations$: Observable<boolean>;
  abstract enableMultiPageRuns$: Observable<boolean>;
  abstract enableTrimbleConnectProjects$: Observable<boolean>;
  abstract isCountedUpdated$: Observable<boolean>;
  abstract isDrawingsLoaded$: Observable<boolean>;
  abstract keyboardShortcuts$: Observable<KeyboardShortcuts>;
  abstract polarSettings$: Observable<PolarSettings>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedOrDefaultStyle$: Observable<CanvasStyle>;
  abstract selectedSearchId$: Observable<string>;
  abstract selectedSubJob$: Observable<SubJob>;
  abstract showPointText$: Observable<string>;
  abstract showSegmentLength$: Observable<boolean>;
  abstract showVerticalLength$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract featureDrawingVersioningEnabled$: Observable<boolean>;
  abstract featureDrawingVersioningSagaEnabled$: Observable<boolean>;

  abstract canDeleteLinkedAnnotations();
  abstract deleteDrawingOverlay(drawingOverlayId: string);
  abstract getDrawingOverlays(estimateId: string);
  abstract linkAnnotationGroup(groupId: string, takeoffId: string): void;
  abstract replaceDrawingOverlay(overlay: DrawingOverlay);
  abstract updateDrawingOverlay(overlay: DrawingOverlay);
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean);
  abstract selectDrawing(drawingId: any): any;
  abstract selectNextDrawing(): void;
  abstract selectNextSelectedDrawing(): void;
  abstract selectPreviousDrawing(): void;
  abstract selectPreviouslySelectedDrawing(): void;
  abstract setActiveLayer(layerId: string): void;
  abstract setActiveStyle(styleId: string): void;
  abstract setDrawingsListFilterText(filteredText: string);
  abstract setScaleOnDrawing(scale, activeDrawing): void;
  abstract setSelectedSearchId(searchId: string);
  abstract swapDrawings(originalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix);
  abstract updateCounts(drawingUrl: string, counts: Count[]);
  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number);
  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
  abstract checkDrawingNameExistance(estimateId: string, drawingName: string): Observable<boolean>;
  abstract renameDrawing(drawingId: string, newName: string, oldName: string);
  abstract orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix);
}
