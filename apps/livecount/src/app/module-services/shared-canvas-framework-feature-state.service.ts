import { Injectable } from '@angular/core';
import { LinePatternType, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { StateService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasStyle, linePatternMap } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Drawing, Legend } from '@hcworkspace/shared/drawings/model';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/estimating/user-settings/data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/user-settings/model';
import { combineLatest, Observable } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkFeatureStateService extends StateService {
  enableCopyPasteAnnotations$: Observable<boolean>;
  enableMergeSplitAnnotations$: Observable<boolean>;
  enableDimensionTool$: Observable<boolean>;
  enableArrowTool$: Observable<boolean>;
  enableHighlighterTool$: Observable<boolean>;
  enableRectangularWorkspaceTool$: Observable<boolean>;
  enablePolygonWorkspaceTool$: Observable<boolean>;
  enableManualCountTool$: Observable<boolean>;
  enableManualLinkedCountTool$: Observable<boolean>;
  enableLengthTool$: Observable<boolean>;
  enableManualLinkedLengthTool$: Observable<boolean>;
  enableAutoCountTool$: Observable<boolean>;
  enableAreaTool$: Observable<boolean>;
  enableFilters$: Observable<boolean>;
  enableStyles$: Observable<boolean>;
  enableLayers$: Observable<boolean>;
  polarSettings$: Observable<PolarSettings>;
  enableLegend$: Observable<boolean>;
  enablePolarModeTool$: Observable<boolean>;
  selectedOrDefaultStyle$: Observable<CanvasStyle>;
  enableAddersElevation$: Observable<boolean>;
  enableInsertPoint$: Observable<boolean>;
  enableDrawingCompare$: Observable<boolean>;
  canvasSettings$: Observable<CanvasSettings>;
  showSegmentLength$: Observable<boolean>;
  showVerticalLength$: Observable<string>;
  enableMultiPageRuns$: Observable<boolean>;
  showPointText$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  enableDebugTool$: Observable<boolean>;
  keyboardShortcuts$: Observable<KeyboardShortcuts>;
  enableLinkedViewTool$: Observable<boolean>;
  enableDetachedWindowSelect$: Observable<boolean>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private canvasStyleMapper: CanvasStyleMapper,
    private drawingsFacade: DrawingsFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private stylesFacade: StylesFacade
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;

    this.enableCopyPasteAnnotations$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_CopyPasteAnnotations || environmentFeatures.copyPasteAnnotations)
    );
    this.enableMergeSplitAnnotations$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MergeSplitAnnotations || environmentFeatures.mergeSplit)
    );
    this.enableInsertPoint$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_InsertPoint || environmentFeatures.insertPoint)
    );
    this.enableDrawingCompare$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DrawingCompare || environmentFeatures.drawingCompare)
    );
    this.enableDimensionTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Dimension || environmentFeatures.dimensionTool)
    );
    this.enableArrowTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_ArrowAnnotation || environmentFeatures.arrowTool)
    );
    this.enableHighlighterTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Highlighter || environmentFeatures.highlighterTool)
    );
    this.enableRectangularWorkspaceTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_RectangularWorkspace || environmentFeatures.rectangularWorkspaceTool)
    );
    this.enablePolygonWorkspaceTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_PolygonWorkspace || environmentFeatures.polygonWorkspaceTool)
    );
    this.enableManualCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_ManualCountAnnotation || environmentFeatures.manualCountTool)
    );
    this.enableManualLinkedCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_FakeLinked || environmentFeatures.fakeLinked)
    );
    this.enableLengthTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_LengthAnnotation || environmentFeatures.lengthTool)
    );
    this.enableManualLinkedLengthTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_FakeLinked || environmentFeatures.fakeLinked)
    );
    this.enableAutoCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AutoCount || environmentFeatures.autoCountTool)
    );
    this.enableLinkedViewTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_LinkedViews || environmentFeatures.linkedViews)
    );
    this.enableAreaTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AreaAnnotation || environmentFeatures.areaTool)
    );
    this.enableFilters$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Filters || environmentFeatures.filters));
    this.enableLegend$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DrawingLegend || environmentFeatures.drawingLegend)
    );
    this.enablePolarModeTool$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_PolarMode || environmentFeatures.polarModeSettings)
    );
    this.enableStyles$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Styles || environmentFeatures.filters));
    this.enableLayers$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));
    this.polarSettings$ = this.sharedUserSettingsFacade.polarSettings$;
    this.enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.enableMultiPageRuns$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MultiPageRuns || environmentFeatures.multiPageRuns)
    );
    this.canvasSettings$ = this.sharedUserSettingsFacade.canvasSettings$;
    this.enableDebugTool$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_DebugTools || environmentFeatures.debugTools)
    );

    this.showSegmentLength$ = combineLatest([
      this.sharedUserSettingsFacade.canvasSettings$.pipe(pluck('showSegmentLength')),
      this.drawingsFacade.selectedDrawing$.pipe(pluck('scale', 'scaleType')),
    ]).pipe(
      map(([selectedSegmentLength, scaleType]) => {
        return selectedSegmentLength === SegmentLengths.showWhenSelected && scaleType !== ScaleType.NoScale;
      })
    );
    this.showVerticalLength$ = this.sharedUserSettingsFacade.canvasSettings$.pipe(pluck('showVerticalLength'));
    this.showPointText$ = this.sharedUserSettingsFacade.canvasSettings$.pipe(pluck('showPointText'));

    this.selectedOrDefaultStyle$ = combineLatest([
      this.enableStyles$,
      this.enableLayers$,
      this.stylesFacade.activeStyle$,
      this.layersFacade.activeLayerId$,
    ]).pipe(
      map(([stylesEnabled, layersEnabled, style, layerId]) => {
        if (stylesEnabled) {
          const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
          return {
            ...canvasStyle,
            layerId: layersEnabled ? layerId : 'default',
          };
        }
        return {
          stroke: '#084a91',
          strokeWidth: 3,
          vertexStroke: '#084a91',
          fill: '#084a91',
          linePattern: linePatternMap[LinePatternType.Solid],
          styleId: 'default'
        };
      })
    );

    this.keyboardShortcuts$ = this.sharedUserSettingsFacade.keyboardShortcuts$;
    
    this.enableDetachedWindowSelect$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DetachedWindowSelect || environmentFeatures.detachedWindowSelect)
    );
  }

  saveLegend(drawingId: string, legend: Legend) {
    this.drawingsFacade.saveLegend(drawingId, legend);
  }

  selectNextDrawing() {
    this.drawingsFacade.nextDrawing();
  }

  selectPreviousDrawing() {
    this.drawingsFacade.previousDrawing();
  }

  selectPreviouslySelectedDrawing(): void {
    this.drawingsFacade.selectPreviouslySelectedDrawing();
  }

  selectNextSelectedDrawing(): void {
    this.drawingsFacade.selectNextSelectedDrawing();
  }

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }
}
