import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasStyleMapper } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, of } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  selectedSubJob$ = of(<SubJob>{});
  allLayers$ = this.layersFacade.layers$;
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  userName$ = this.mepAuthenticationFacade.userName$;
  userId$ = this.mepAuthenticationFacade.userId$;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private autocountFacade: AutocountFacade,
    private canvasStyleMapper: CanvasStyleMapper,
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {
    super();
  }

  updateCurrentAdderOrElevationValue = (currentAdderOrElevationValue?: number) =>
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);

  setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }

  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);

  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);

  updateSelectedMatches = (matchSelections: MatchSelection[]) =>
    this.autocountFacade.updateSelectedMatches(matchSelections);

  canDeleteLinkedAnnotations = () => false;
}
