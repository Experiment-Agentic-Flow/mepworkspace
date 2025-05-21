import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { combineLatest } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  activeLayerId$ = this.layersFacade.activeLayerId$;
  activeStyleId$ = this.stylesFacade.activeStyleId$;
  allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
  currentActiveDrawings$ = this.drawingsFacade.currentActiveDrawings$;
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsApi.graphicalTakeoffSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  canvasSettings = toSignal(this.canvasSettings$);
  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;

  keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
    map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  );

  polarSettings$ = this.canvasSettings$.pipe(map((canvasSettings) => canvasSettings?.polarSettings));
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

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

  deleteDrawingOverlay = (drawingOverlayId: string) => {
    this.drawingsFacade.deleteDrawingOverlay(drawingOverlayId);
  };
  getDrawingOverlays = (estimateId: string) => {
    this.drawingsFacade.getDrawingOverlays(estimateId);
  };
  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);
  updateDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.updateDrawingOverlay(overlay);
  setDrawingsListFilterText = (filteredText: string) => {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  };

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
    private sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi,
    private stylesFacade: StylesFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService
  ) {
    super();
  }

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }
}
