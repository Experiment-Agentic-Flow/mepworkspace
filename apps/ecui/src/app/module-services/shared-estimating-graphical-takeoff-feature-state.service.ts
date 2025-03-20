import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  defaultData,
  KeyboardShortcuts,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, of } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  activeLayerId$ = this.layersFacade.activeLayerId$;
  activeStyleId$ = this.stylesFacade.activeStyleId$;
  allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
  currentActiveDrawings$ = this.drawingsFacade.currentActiveDrawings$;
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => this.ensureCanvasSettings(userSettings?.canvasSettings))
  );
  canvasSettings = toSignal(this.canvasSettings$);

  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  enableAddersElevation$ = this.featureFlagsApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );
  enableAreaTool$ = this.featureFlagsApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AreaAnnotation || environment.features.areaTool)
  );
  enableDebugTool$ = of(environment.features.debugTools);
  enableMergeSplitAnnotations$ = this.featureFlagsApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MergeSplitAnnotations || environment.features.mergeSplit)
  );
  enableMultiPageRuns$ = this.featureFlagsApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MultiPageRuns || environment.features.multiPageRuns)
  );
  enableTrimbleConnectProjects$ = of(false);

  keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  );
  polarSettings$ = this.canvasSettings$.pipe(map((canvasSettings) => canvasSettings?.polarSettings));
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

  selectedSubJob$ = of(<SubJob>{});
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

  updateDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.updateDrawingOverlay(overlay);

  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);

  setDrawingsListFilterText = (filteredText: string) => {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  };

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();
  }

  linkAnnotationGroup() {
    throw new Error('linkAnnotationGroup is not implemented');
  }

  ensureCanvasSettings(canvasSettings: CanvasSettings): CanvasSettings {
    if ( ! canvasSettings) {
      canvasSettings = defaultData.canvasSettings;
    } else if ( ! canvasSettings.polarSettings) {
      canvasSettings.polarSettings = defaultData.canvasSettings.polarSettings;
    }
    return canvasSettings;
  }  
}
