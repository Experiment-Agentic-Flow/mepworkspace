import { Injectable } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasStyleMapper } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { Observable, combineLatest, of } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { MockService } from '../services/mock.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    throw new Error('Method not implemented.');
  }
  setActiveLayer(layerId: string): void {
    throw new Error('Method not implemented.');
  }
  setActiveStyle(styleId: string): void {
    throw new Error('Method not implemented.');
  }
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  activeDrawingSearches$ = of(<SearchResult[]>[]);
  activeLayerId$ = of('');
  activeStyleId$ = of('');
  allDrawings$ = of(this.mockService.loadDrawings());
  currentDrawings$ = this.drawingsFacade.currentDrawings$;
  allLayers$ = this.layersFacade.layers$;
  allScales$ = this.drawingsFacade.allScales$;
  autoRenameDrawingEnabled$ = of(true);
  canBranchLengthTakeoff$ = of(false);
  canDeleteLinkedAnnotations = () => false;
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;
  currentDrawingScale$ = of(<any>{});
  deleteDrawingOverlay = () => {};
  downloadDrawingOverlay = (overlay: DrawingOverlay) => {};
  downloadMultipleDrawingOverlays = (overlays: DrawingOverlay[]) => {};
  drawingOverlays$ = of(<DrawingOverlay[]>[]);
  drawingsListFilterText$ = of('');
  enableAddersElevation$ = of(true);
  enableAreaTool$ = of(true);
  enableAutoCountTool$ = of(true);
  enableAutomateTakeoffTool$ = of(false);
  enableDebugTool$ = of(true);
  enableLengthTool$ = of(true);
  enableManualCountTool$ = of(true);
  enableLegend$ = of(true);
  enableMergeSplitAnnotations$ = of(true);
  enableMultiPageRuns$ = of(true);
  enableOrganizeDrawings$ = of(true);
  featureMeasurementSummary$ = of(true);
  showSegmentLength$ = combineLatest([
    this.canvasSettings$.pipe(pluck('showSegmentLength')),
    this.drawingsFacade.selectedDrawing$.pipe(pluck('scale', 'scaleType')),
  ]).pipe(
    map(([selectedSegmentLength, scaleType]) => {
      return selectedSegmentLength === SegmentLengths.showWhenSelected && scaleType !== ScaleType.NoScale;
    })
  );
  showVerticalLength$ = this.canvasSettings$.pipe(pluck('showVerticalLength'));
  featureLinkUnlinkAnnotation$ = of(true);
  featureSaveOverlays$ = of(true);
  featureOverlaySettings$ = of(true);
  getDrawingOverlays = (estimateId: string) => {
    //this.drawingsFacade.getDrawingOverlays('676f2833-434f-49f4-81d9-3537c34a69e5');
  };
  isCountedUpdated$ = of(false);
  isDrawingsLoaded$ = of(true);
  isDownloadDrawingOverlayInProgress$ = of(false);
  loadAllScales = () => this.loadAllScales();
  replaceDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.replaceDrawingOverlay(overlay);
  updateDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.updateDrawingOverlay(overlay);
  saveCalibratedDrawingScale = (calibratedScale: Scale) => {};
  saveDrawingOverlay = (overlay: DrawingOverlay, onCopyAnnotations: boolean) =>
    this.drawingsFacade.saveDrawingOverlay(overlay, onCopyAnnotations);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(this.mockService.loadDrawings()[0].id);
  selectedDrawing$ = of(this.mockService.loadDrawings()[0]);
  selectedEstimateId$ = of(this.mockService.loadEstimate().id);
  selectedEstimate$ = of(this.mockService.loadEstimate());
  selectedSearchId$ = of(<string>{});
  selectedSubJob$ = of(<SubJob>{});
  setSelectedSearchId = (searchId: string) => {};
  swapDrawings = () => {};
  updateCounts = () => {};
  updateCurrentAdderOrElevationValue = () => {};
  updateSelectedMatches = () => {};
  setDrawingsListFilterText = (filteredText: string) => {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  };
  polarSettings$ = of(this.polarSettings());
  showPointText$ = this.canvasSettings$.pipe(pluck('showPointText'));
  keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  );
  selectedOrDefaultStyle$ = combineLatest([of(<Style>{}), of()]).pipe(
    map(([style, layerId]) => {
      layerId = 'default';
      style = this.mockService.loadStyle();
      const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
      return {
        ...canvasStyle,
        layerId,
      };
    })
  );

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    private layersFacade: LayersFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private canvasStyleMapper: CanvasStyleMapper,
    private mockService: MockService
  ) {
    super();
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
  public setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
  polarSettings(): PolarSettings {
    let polarSettings: PolarSettings = {
      polarCountEnabled: true,
      angleInterval: 5,
    };
    return polarSettings;
  }

  checkDrawingNameExistance = (estimateId: string, drawingName: string): Observable<boolean> =>
    this.drawingsService.drawingNameExists(estimateId, drawingName);

  renameDrawing(drawingId: string, newName: string, oldName: string) {
    this.drawingsFacade.editDrawingName(drawingId, newName, oldName);
  }
}
