import { Injectable } from '@angular/core';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { CanvasStyle } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, SearchResult, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  CanvasSettings,
  defaultData,
  KeyboardShortcuts,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  allLayers$: Observable<LayerNode[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  userId$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  addCanvasCommand$: Observable<any>;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  enableAddersElevation$: Observable<boolean>;
  enableUnlinkedFeature$: Observable<boolean>;
  featureAnnotationProperties$: Observable<boolean>;
  featureLayers$: Observable<boolean>;
  featureStyles$: Observable<boolean>;
  featureSaveOverlays$: Observable<boolean>;
  activeStyleId$: Observable<string>;
  canvasSettings$: Observable<CanvasSettings>;
  activeLayerId$: Observable<string>;
  selectedOrDefaultStyle$: Observable<CanvasStyle>;
  enableLayers$: Observable<boolean>;
  isometricScale$: Observable<boolean>;
  isMetric$: Observable<boolean>;
  isCurrentDrawingScaleIsometric$: Observable<boolean>;
  keyboardShortcuts$: Observable<KeyboardShortcuts>;
  isDrawingsLoaded$: Observable<boolean>;
  selectedSubJob$: Observable<SubJob>;
  enableDetachedWindows$: Observable<boolean>;
  enableDetachedWindowSelect$: Observable<boolean>;
  showFlyoutForCurrentRun$ = of(false);
  currentAdderOrElevationValue$: Observable<number>;
  drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  drawingOverlays$: Observable<DrawingOverlay[]>;

  loadAllScales = () => this.drawingsFacade.loadAllScales();
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);

  setSelectedSearchId(searchId: string) {
    this.autocountFacade.setSelectedSearchId(searchId);
  }
  selectedSearchId$: Observable<string>;
  updateSelectedMatches(matchSelections: MatchSelection[]) {
    this.autocountFacade.updateSelectedMatches(matchSelections);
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
    private licenseFacade: LicenseFacade,
    private scalesFacade: ScalesFacade,
    private stylesFacade: StylesFacade,

    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private layersFacade: LayersFacade,
    private autocountFacade: AutocountFacade,
    private viewsFacade: ViewsFacade,
    private drawingService: DrawingsService,
    private canvasStyleMapper: CanvasStyleMapper,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.allLayers$ = this.layersFacade.layers$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([
      this.scalesFacade.scales$,
      this.estimatesFacade.selectedEstimateMeasurementSystem$,
    ]).pipe(
      map(([scales, measurementSystem]) => {
        return measurementSystem === MeasurementSystem.UsScale
          ? scales.filter((scale) => scale.scaleType !== ScaleType.Metric)
          : scales.filter((scale) => scale.scaleType !== ScaleType.Imperial);
      })
    );
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

    const environmentFeatures = environment.features;
    this.enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.enableUnlinkedFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map(
        (data) =>
          data.TruEst_LC_ManualCountAnnotation ||
          environmentFeatures.manualCountTool ||
          data.TruEst_LC_LengthAnnotation ||
          environmentFeatures.lengthTool
      )
    );
    this.featureAnnotationProperties$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AnnotationProperties || environmentFeatures.annotationProperties)
    );
    this.featureLayers$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Layers || environmentFeatures.layers)
    );
    this.featureStyles$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Styles || environmentFeatures.styles)
    );
    this.featureSaveOverlays$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_SaveOverlays || environmentFeatures.styles)
    );
    this.activeStyleId$ = combineLatest([this.layersFacade.activeLayer$, this.stylesFacade.activeStyleId$]).pipe(
      map(([layer, styleId]) => {
        if (layer?.metadata?.styleReferenceId) {
          styleId = layer.metadata.styleReferenceId;
          return styleId;
        }
        return styleId;
      })
    );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((userSettings) => userSettings?.canvasSettings ?? (defaultData.canvasSettings as CanvasSettings))
    );
    this.activeLayerId$ = this.layersFacade.activeLayerId$;
    this.enableLayers$ = this.featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));

    this.selectedOrDefaultStyle$ = combineLatest([
      this.enableLayers$,
      this.stylesFacade.activeStyle$,
      this.layersFacade.activeLayerId$,
    ]).pipe(
      map(([layersEnabled, style, layerId]) => {
        const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
        return {
          ...canvasStyle,
          layerId: layersEnabled ? layerId : 'default',
        };
      })
    );
    this.selectedSearchId$ = this.autocountFacade.selectedSearchId$;
    this.activeDrawingSearches$ = this.autocountFacade.activeDrawingSearches$;
    this.isCountedUpdated$ = this.autocountFacade.isCountedUpdated$;
    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));
    this.isMetric$ = this.estimatesFacade.isMetric$;
    this.isCurrentDrawingScaleIsometric$ = this.drawingsFacade.activeDrawingScale$.pipe(
      map((scale) => scale?.scaleType === ScaleType.NoScale)
    );
    this.keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((usersettings) => usersettings?.keyboardShortcuts as KeyboardShortcuts)
    );
    this.isDrawingsLoaded$ = this.drawingsFacade.loaded$;
    this.selectedSubJob$ = this.estimatesFacade.selectedSubJob$;

    this.enableDetachedWindows$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DetachedWindows || environmentFeatures.detachedWindows)
    );
    this.enableDetachedWindowSelect$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DetachedWindowSelect || environmentFeatures.detachedWindowSelect)
    );

    this.drawingOverlays$ = this.drawingsFacade.drawingOverlays$;


    //end of constructor
  }

  public setScaleOnDrawing(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }

  public canDeleteLinkedAnnotations() {
    return true;
  }

  public swapDrawings(orginalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix) {
    this.drawingsFacade.swapDrawings(orginalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix);
  }

  handleDebugMessage(message: { action: string; actionParams: { [key: string]: any } }): void {
    console.warn('debug message handler not implemented', message);
  }

  createLinkedView(openingLink: View, closingLink: View) {
    this.viewsFacade.createLinkedView(openingLink, closingLink);
  }

  public loadViewsForEstimate(estimateId: any) {
    this.viewsFacade.loadViewsForEstimate(estimateId);
  }

  getDrawingsForEstimate(estimateId: string) {
    return this.drawingsFacade.getDrawingOverlays(estimateId);
  }

  checkDrawingNameExistance = (estimateId: string, drawingName: string): Observable<boolean> =>
    this.drawingService.drawingNameExists(estimateId, drawingName);

  renameDrawing(drawingId: string, newName: string, oldName: string) {
    this.drawingsFacade.editDrawingName(drawingId, newName, oldName);
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number){
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  }

  setDrawingsListFilterText(filteredText: string) {
    this.drawingsFacade.setDrawingsListFilterText(filteredText);
  }

  saveDrawingOverlay(overlay: DrawingOverlay) {
      this.drawingsFacade.saveDrawingOverlay(overlay);
  }

  public getDrawingOverlays(estimateId: string) {
    this.drawingsFacade.getDrawingOverlays(estimateId);
  }
}
