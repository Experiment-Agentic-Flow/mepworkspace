import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasStyleMapper } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  activeDrawingSearches$ = this.autocountFacade.activeDrawingSearches$;
  activeLayerId$ = this.layersFacade.activeLayerId$;
  activeStyleId$ = this.stylesFacade.activeStyleId$;
  allDrawings$ = this.drawingsFacade.allDrawings$;
  currentDrawings$ = this.drawingsFacade.currentDrawings$;
  allLayers$ = this.layersFacade.layers$;
  allScales$ = this.drawingsFacade.allScales$;
  autoRenameDrawingEnabled$ = this.licenseFacade.featureDevAutoRenameDrawing$;
  canBranchLengthTakeoff$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_BranchLengthTakeoff));
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  drawingOverlays$ = this.drawingsFacade.drawingOverlays$;
  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );
  enableAreaTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AreaAnnotation || environment.features.areaTool)
  );
  enableAutoCountTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AutoCount || environment.features.autoCountTool)
  );
  enableAutomateTakeoffTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_2DCanvas_AutomateTakeoff || environment.features.automateTakeoffTool)
  );
  enableDebugTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.LC_DebugTools || environment.features.debugTools)
  );
  enableLengthTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_LengthAnnotation || environment.features.lengthTool)
  );
  enableManualCountTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_ManualCountAnnotation || environment.features.manualCountTool)
  );
  enableLegend$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_DrawingLegend || environment.features.drawingLegend)
  );
  enableMergeSplitAnnotations$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MergeSplitAnnotations || environment.features.mergeSplit)
  );
  enableMultiPageRuns$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MultiPageRuns || environment.features.multiPageRuns)
  );
  enableOrganizeDrawings$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_OrganizeDrawings || environment.features.organizeDrawings)
  );
  featureMeasurementSummary$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MeasurementSummary || environment.features.measurementSummary)
  );
  featureSaveOverlays$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_SaveOverlays));
  featureOverlaySettings$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_OverlaySettings));
  isCountedUpdated$ = this.autocountFacade.isCountedUpdated$;
  isDrawingsLoaded$ = this.drawingsFacade.loaded$;
  keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  );
  polarSettings$ = this.canvasSettings$.pipe(map((canvasSettings) => canvasSettings?.polarSettings));
  selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
  selectedOrDefaultStyle$ = combineLatest([this.stylesFacade.activeStyle$, this.layersFacade.activeLayerId$]).pipe(
    map(([style, layerId]) => {
      const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
      return {
        ...canvasStyle,
        layerId: layerId,
      };
    })
  );
  selectedSearchId$ = this.autocountFacade.selectedSearchId$;
  selectedSubJob$ = this.estimatesFacade.selectedSubJob$;
  showPointText$ = this.canvasSettings$.pipe(pluck('showPointText'));
  showSegmentLength$ = combineLatest([
    this.canvasSettings$.pipe(pluck('showSegmentLength')),
    this.drawingsFacade.selectedDrawing$.pipe(pluck('scale', 'scaleType')),
  ]).pipe(
    map(([selectedSegmentLength, scaleType]) => {
      return selectedSegmentLength === SegmentLengths.showWhenSelected && scaleType !== ScaleType.NoScale;
    })
  );
  showVerticalLength$ = this.canvasSettings$.pipe(pluck('showVerticalLength'));
  featureLinkUnlinkAnnotation$ = this.licenseFacade.featureLinkUnlinkAnnotation$;

  canDeleteLinkedAnnotations = () => false;
  deleteDrawingOverlay = (drawingOverlayId: string) => {
    this.drawingsFacade.deleteDrawingOverlay(drawingOverlayId);
  };
  getDrawingOverlays = (estimateId: string) => {
    this.drawingsFacade.getDrawingOverlays(estimateId);
  };
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  replaceDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.replaceDrawingOverlay(overlay);
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  saveDrawingOverlay = (overlay: DrawingOverlay, onCopyAnnotations: boolean) =>
    this.drawingsFacade.saveDrawingOverlay(overlay, onCopyAnnotations);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);
  setSelectedSearchId = (searchId: string) => this.autocountFacade.setSelectedSearchId(searchId);
  swapDrawings = (originalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix) =>
    this.drawingsFacade.swapDrawings(originalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix);
  updateCounts = (drawingUrl: string, counts: Count[]) => this.autocountFacade.updateCounts(drawingUrl, counts);
  updateCurrentAdderOrElevationValue = (currentAdderOrElevationValue?: number) =>
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  updateDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.updateDrawingOverlay(overlay);
  updateSelectedMatches = (matchSelections: MatchSelection[]) =>
    this.autocountFacade.updateSelectedMatches(matchSelections);
  setDrawingsListFilterText = (filteredText: string) => {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  };

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private autocountFacade: AutocountFacade,
    private canvasStyleMapper: CanvasStyleMapper,
    private drawingsFacade: DrawingsFacade,
    private drawingService: DrawingsService,
    private estimatesFacade: HcuiEstimatesFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade
  ) {
    super();
  }

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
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

  checkDrawingNameExistance = (estimateId: string, drawingName: string): Observable<boolean> =>
    this.drawingService.drawingNameExists(estimateId, drawingName);

  renameDrawing(drawingId: string, newName: string, oldName: string) {
    this.drawingsFacade.editDrawingName(drawingId, newName, oldName);
  }
}
