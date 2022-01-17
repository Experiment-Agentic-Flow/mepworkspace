import { Injectable } from '@angular/core';
import { linePatternMap, Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Count, SearchResult } from '@hcworkspace/shared/autocount/model';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  allLayers$: Observable<LayerNode[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  lcFeatures$: Observable<boolean>;
  convertingDrawings$: Observable<Partial<Drawing>[]>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  addCanvasCommand$: Observable<any>;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  drawingsConvertURI = this.config.drawingsConvertURI;
  enableAddersElevation$: Observable<boolean>;
  enableUnlinkedFeature$: Observable<boolean>;
  featureAnnotationProperties$: Observable<boolean>;
  featureLayers$: Observable<boolean>;
  featureStyles$: Observable<boolean>;
  activeStyleId$: Observable<string>;
  canvasSettings$: Observable<CanvasSettings>;
  activeLayerId$: Observable<string>;
  selectedOrDefaultStyle$: Observable<any>;
  enableLayers$: Observable<boolean>;
  isometricScale$: Observable<boolean>;
  isMetric$: Observable<boolean>;
  isCurrentDrawingScaleIsometric$: Observable<boolean>;

  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing = (convertId: string, filename: string, estimateId, userId: string) =>
    this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  canDeleteDrawing = (id: string) => this.sharedDrawingsStateService.canDeleteDrawing(id);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);

  setSelectedSearchId(searchId: string) {
    this.autocountFacade.setSelectedSearchId(searchId);
  }
  selectedSearchId$: Observable<string>;
  changeMatchSelection(searchId: string, className: string, isSelected: boolean) {
    this.autocountFacade.changeMatchSelection(searchId, className, isSelected);
  }
  updateCounts(drawingUrl: string, counts: Count[]) {
    this.autocountFacade.updateCounts(drawingUrl, counts);
  }
  activeDrawingSearches$: Observable<SearchResult[]>;
  isCountedUpdated$: Observable<boolean>;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private sharedDrawingsStateService: SharedDrawingsStateService,
    private licenseFacade: LicenseFacade,
    private scalesFacade: ScalesFacade,
    private stylesFacade: StylesFacade,

    private userSettingsFacade: SharedUserSettingsFacade,
    private layersFacade: LayersFacade,
    private autocountFacade: AutocountFacade
  ) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.allLayers$ = this.layersFacade.layers$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$, this.estimatesFacade.selectedEstimateMeasurementSystem$]).pipe(
      map(([scales, measurementSystem]) => {
        return measurementSystem === MeasurementSystem.UsScale
          ? scales.filter(scale => scale.scaleType !== ScaleType.Metric)
          : scales.filter(scale => scale.scaleType !== ScaleType.Imperial)
      })
    );
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;

    const environmentFeatures = environment.features;
    this.enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation));
    this.enableUnlinkedFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data => (data.TruEst_LC_ManualCountAnnotation || environmentFeatures.manualCountTool)
      || (data.TruEst_LC_LengthAnnotation || environmentFeatures.lengthTool))));
    this.featureAnnotationProperties$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_AnnotationProperties || environmentFeatures.annotationProperties));
    this.featureLayers$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));
    this.featureStyles$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Styles || environmentFeatures.styles));
    this.activeStyleId$ = combineLatest([this.layersFacade.activeLayer$, this.stylesFacade.activeStyleId$]).pipe(
      map(([layer, styleId]) => {
        if (layer?.metadata?.styleReferenceId) {
          styleId = layer.metadata.styleReferenceId;
          return styleId;
        }
        return styleId;
      })
    );
    this.canvasSettings$ = this.userSettingsFacade.canvasSettings$;
    this.activeLayerId$ = this.layersFacade.activeLayerId$;
    this.enableLayers$ = this.featureFlagData$.pipe(
        map((data) => data.TruEst_LC_Layers || environmentFeatures.layers)
    );

    this.selectedOrDefaultStyle$ = combineLatest([this.enableLayers$, this.stylesFacade.activeStyle$, this.layersFacade.activeLayerId$]).pipe(
        map(([layersEnabled, style, layerId]) => {
              return {
                fill: style.fillColor,
                stroke: style.lineColor,
                strokeWidth: style.strokeWidth,
                vertexStroke: style.pointColor,
                highlighterColor: style.highlighterColor,
                highlighterWidth: style.highlighterWidth,
                linePattern: linePatternMap[style.linePattern],
                styleId: style.id,
                circleStyle: style.pointStyle,
                radius: style.pointSize,
                layerId: layersEnabled ? layerId : 'default',
                transparency: style.transparency,
                pointText: style.pointText,
                opacity: style.opacity
              };
            }
        ));
  this.selectedSearchId$ = this.autocountFacade.selectedSearchId$;
  this.activeDrawingSearches$ = this.autocountFacade.activeDrawingSearches$; 
  this.isCountedUpdated$ = this.autocountFacade.isCountedUpdated$;
    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));
    this.isMetric$ = this.estimatesFacade.isMetric$;
    this.isCurrentDrawingScaleIsometric$ = this.drawingsFacade.activeDrawingScale$.pipe(
        map(scale => scale?.scaleType === ScaleType.NoScale));
  }
  public setScaleOnDrawing(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
}
