import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureStateService extends StateService {
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  activeDrawingSearches$ = this.autocountFacade.activeDrawingSearches$;
  allDrawings$ = this.drawingsFacade.allDrawings$;
  allLayers$ = this.layersFacade.layers$;
  allScales$ = this.drawingsFacade.allScales$;
  canDeleteLinkedAnnotations = () => false;
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );
  enableDetachedWindows$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_DetachedWindows || environment.features.detachedWindows)
  );
  enableDetachedWindowSelect$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_DetachedWindowSelect || environment.features.detachedWindowSelect)
  );
  featureAnnotationProperties$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AnnotationProperties || environment.features.annotationProperties)
  );
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  featureSaveOverlays$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_SaveOverlays));
  isCountedUpdated$ = this.autocountFacade.isCountedUpdated$;
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
  selectedOrDefaultStyle$ = combineLatest([this.stylesFacade.activeStyle$, this.layersFacade.activeLayerId$]).pipe(
    map(([style, layerId]) => {
      const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
      return {
        ...canvasStyle,
        layerId,
      };
    })
  );
  selectedSearchId$ = this.autocountFacade.selectedSearchId$;
  selectedSubJob$ = this.estimatesFacade.selectedSubJob$;
  setSelectedSearchId = (searchId: string) => this.autocountFacade.setSelectedSearchId(searchId);
  updateCounts = (drawingUrl: string, counts: Count[]) => this.autocountFacade.updateCounts(drawingUrl, counts);
  updateCurrentAdderOrElevationValue = (currentAdderOrElevationValue?: number) =>
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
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
    private estimatesFacade: HcuiEstimatesFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade
  ) {
    super();
  }

  public setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
}
