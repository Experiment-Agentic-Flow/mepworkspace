import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasStyle, linePatternMap } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, Legend } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasSettings,
  defaultData,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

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
  enableStyles$: Observable<boolean>;
  enableLayers$: Observable<boolean>;
  polarSettings$: Observable<PolarSettings>;
  enableLegend$: Observable<boolean>;
  enablePolarModeTool$: Observable<boolean>;
  selectedOrDefaultStyle$: Observable<CanvasStyle>;
  enableAddersElevation$: Observable<boolean>;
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
  featureMeasurementSummary$: Observable<boolean>;
  enableRenderPDFOnCanvas$: Observable<boolean>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private canvasStyleMapper: CanvasStyleMapper,
    private drawingsFacade: DrawingsFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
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
    this.enableLegend$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DrawingLegend || environmentFeatures.drawingLegend)
    );
    this.enablePolarModeTool$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_PolarMode || environmentFeatures.polarModeSettings)
    );
    this.enableStyles$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Styles));
    this.enableLayers$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));
    this.enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.enableMultiPageRuns$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MultiPageRuns || environmentFeatures.multiPageRuns)
    );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((userSettings) => userSettings?.canvasSettings ?? (defaultData.canvasSettings as CanvasSettings))
    );
    this.polarSettings$ = this.canvasSettings$.pipe(map((canvasSettings) => canvasSettings?.polarSettings));

    this.enableDebugTool$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_DebugTools || environmentFeatures.debugTools)
    );

    this.showSegmentLength$ = combineLatest([
      this.canvasSettings$.pipe(pluck('showSegmentLength')),
      this.drawingsFacade.selectedDrawing$.pipe(pluck('scale', 'scaleType')),
    ]).pipe(
      map(([selectedSegmentLength, scaleType]) => {
        return selectedSegmentLength === SegmentLengths.showWhenSelected && scaleType !== ScaleType.NoScale;
      })
    );
    this.showVerticalLength$ = this.canvasSettings$.pipe(pluck('showVerticalLength'));
    this.showPointText$ = this.canvasSettings$.pipe(pluck('showPointText'));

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
          baseStroke: '#084a91',
          strokeWidth: 3,
          baseVertexStroke: '#084a91',
          baseFill: '#084a91',
          linePattern: linePatternMap[LinePatternType.Solid],
          styleId: 'default',
        };
      })
    );

    this.keyboardShortcuts$ = sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
    );

    this.enableDetachedWindowSelect$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DetachedWindowSelect || environmentFeatures.detachedWindowSelect)
    );

    this.featureMeasurementSummary$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MeasurementSummary || environmentFeatures.measurementSummary)
    );

    this.enableRenderPDFOnCanvas$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_RenderPdfOnCanvas || environmentFeatures.renderPDFOnCanvas)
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
