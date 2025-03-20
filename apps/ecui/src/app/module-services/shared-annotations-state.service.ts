import { Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable, combineLatest, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeDrawingScale$: Observable<Scale>;
  allActiveDrawings$: Observable<Drawing[]>;
  allLayers$: Observable<LayerNode[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<MEPEstimateDto>;
  userId$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  addCanvasCommand$: Observable<any>;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  enableAddersElevation$: Observable<boolean>;
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettings: Signal<CanvasSettings>;
  isMetric$: Observable<boolean>;
  isCurrentDrawingScaleIsometric$: Observable<boolean>;
  showFlyoutForCurrentRun$ = of(false);
  currentAdderOrElevationValue$: Observable<any>;
  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);

  featureShowSourceName$: Observable<boolean>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingService: DrawingsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private scalesFacade: ScalesFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private viewsFacade: ViewsFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();
    this.featureFlagData$ = this.featureFlagsApi.featureFlagData$;
    this.allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
    this.allLayers$ = this.layersFacade.layers$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$]).pipe(
      map(([scales]) => {
        return scales.filter((scale) => scale.scaleType !== ScaleType.Metric);
      })
    );
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

    const environmentFeatures = environment.features;
    this.enableAddersElevation$ = this.featureFlagsApi.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.featureShowSourceName$ = this.featureFlagsApi.featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_ShowSourceName)
    );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((userSettings) => this.ensureCanvasSettings(userSettings?.canvasSettings))
    );
    this.canvasSettings = toSignal(this.canvasSettings$);
    this.isMetric$ = of(false);
    this.isCurrentDrawingScaleIsometric$ = this.drawingsFacade.activeDrawingScale$.pipe(
      map((scale) => scale?.scaleType === ScaleType.NoScale)
    );
  }

  public setScaleOnDrawing(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }

  handleDebugMessage(message: { action: string; actionParams: { [key: string]: any } }): void {
    console.warn('debug message handler not implemented', message);
  }

  public loadViewsForEstimate(estimateId: any) {
    this.viewsFacade.loadViewsForEstimate(estimateId);
  }

  getDrawingsForEstimate(estimateId: string) {
    return this.drawingService.getDrawingsForEstimate(estimateId);
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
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
