import { Injectable } from '@angular/core';
// import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable, combineLatest, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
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
  activeDrawingScale$: Observable<Scale>;
  currentDrawingScale$: Observable<any>;
  enableAddersElevation$: Observable<boolean>;
  enableUnlinkedFeature$: Observable<boolean>;
  featureSaveOverlays$: Observable<boolean>;
  canvasSettings$: Observable<CanvasSettings>;
  selectedSearchId$: Observable<string>;
  isMetric$: Observable<boolean>;
  activeDrawingSearches$: Observable<SearchResult[]>;
  isCountedUpdated$: Observable<boolean>;
  isCurrentDrawingScaleIsometric$: Observable<boolean>;
  showFlyoutForCurrentRun$: Observable<boolean>;
  currentAdderOrElevationValue$: Observable<number>;
  drawingsListFilterText$: Observable<string>;
  selectDrawing(drawingId: any) {
    throw new Error('Method not implemented.');
  }
  loadAllScales() {
    throw new Error('Method not implemented.');
  }
  saveCalibratedDrawingScale(calibratedScale: Scale) {
    throw new Error('Method not implemented.');
  }
  setSelectedSearchId(searchId: string) {
    throw new Error('Method not implemented.');
  }
  updateSelectedMatches(matchSelections: MatchSelection[]) {
    throw new Error('Method not implemented.');
  }
  updateCounts(drawingUrl: string, counts: Count[]) {
    throw new Error('Method not implemented.');
  }

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private autocountFacade: AutocountFacade,
    private drawingService: DrawingsService,
    private drawingsFacade: DrawingsFacade,
    private layersFacade: LayersFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private scalesFacade: ScalesFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private viewsFacade: ViewsFacade,
    private mockService: MockService,
  ) {
    super();
    this.featureFlagData$ = of();
    this.allDrawings$ = of(this.mockService.loadDrawings());
    this.allScales$ = of(this.mockService.loadScales());
    this.allLayers$ = this.layersFacade.layers$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$]).pipe(
      map(([scales]) => {
        return scales.filter((scale) => scale.scaleType !== ScaleType.Metric);
      })
    );
    this.selectedDrawing$ = of(this.mockService.loadDrawings()[0]);
    this.selectedEstimateId$ = of(this.mockService.loadEstimate().id);
    this.selectedEstimate$ = of(this.mockService.loadEstimate());
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = of(<Scale>{});
    this.currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

    this.enableAddersElevation$ = of(false);
    this.enableUnlinkedFeature$ = of(false);
    this.featureSaveOverlays$ = of(false);
    // this.activeStyleId$ = combineLatest([this.layersFacade.activeLayer$, this.stylesFacade.activeStyleId$]).pipe(
    //   map(([layer, styleId]) => {
    //     if (layer?.metadata?.styleReferenceId) {
    //       styleId = layer.metadata.styleReferenceId;
    //       return styleId;
    //     }
    //     return styleId;
    //   })
    // );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
    );
   // this.activeLayerId$ = this.layersFacade.activeLayerId$;
    this.selectedSearchId$ = this.autocountFacade.selectedSearchId$;
    this.activeDrawingSearches$ = this.autocountFacade.activeDrawingSearches$;
    this.isCountedUpdated$ = this.autocountFacade.isCountedUpdated$;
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

  public canDeleteLinkedAnnotations() {
    return true;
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
    return this.drawingService.getDrawingsForEstimate(estimateId);
  }

  checkDrawingNameExistance = (estimateId: string, drawingName: string): Observable<boolean> =>
    this.drawingService.drawingNameExists(estimateId, drawingName);

  renameDrawing(drawingId: string, newName: string, oldName: string) {
    this.drawingsFacade.editDrawingName(drawingId, newName, oldName);
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  }
}
