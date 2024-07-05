import { Injectable } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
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
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  activeLayerId$ = this.layersFacade.activeLayerId$;
  activeStyleId$ = this.stylesFacade.activeStyleId$;
  allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
  currentActiveDrawings$ = this.drawingsFacade.currentActiveDrawings$;
  canBranchLengthTakeoff$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_BranchLengthTakeoff));
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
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
  enableAddImageTool$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_AddImageToDrawing));
  enableDebugTool$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.LC_DebugTools || environment.features.debugTools)
  );
  enableMergeSplitAnnotations$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MergeSplitAnnotations || environment.features.mergeSplit)
  );
  enableMultiPageRuns$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MultiPageRuns || environment.features.multiPageRuns)
  );
  enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;

  isDrawingsLoaded$ = this.drawingsFacade.loaded$;
  keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  );
  polarSettings$ = this.canvasSettings$.pipe(map((canvasSettings) => canvasSettings?.polarSettings));
  selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  selectedOrDefaultStyle$ = combineLatest([this.stylesFacade.activeStyle$, this.layersFacade.activeLayerId$]).pipe(
    map(([style, layerId]) => {
      const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
      return {
        ...canvasStyle,
        layerId: layerId,
      };
    })
  );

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

  featureDrawingVersioningSagaEnabled$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_DrawingVersioningSaga)
  );

  deleteDrawingOverlay = (drawingOverlayId: string) => {
    this.drawingsFacade.deleteDrawingOverlay(drawingOverlayId);
  };
  getDrawingOverlays = (estimateId: string) => {
    this.drawingsFacade.getDrawingOverlays(estimateId);
  };
  replaceDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.replaceDrawingOverlay(overlay);
  saveDrawingOverlay = (overlay: DrawingOverlay, onCopyAnnotations: boolean) =>
    this.drawingsFacade.saveDrawingOverlay(overlay, onCopyAnnotations);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);
  swapDrawings = (originalDrawingId, revisedDrawingId, revisedDrawingMatrix) =>
    this.drawingsFacade.swapDrawings(originalDrawingId, revisedDrawingId, revisedDrawingMatrix);
  updateDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.updateDrawingOverlay(overlay);  
  setDrawingsListFilterText = (filteredText: string) => {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  };

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private canvasStyleMapper: CanvasStyleMapper,
    private drawingsFacade: DrawingsFacade,
    private drawingService: DrawingsService,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService
  ) {
    super();
  }

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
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

  orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix) {
    this.drawingsFacade.orchestrateCopyAnnotations(originalDrawingId, revisedDrawingId, matrix);
  }
}
