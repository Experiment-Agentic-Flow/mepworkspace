import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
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
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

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
  isIndustrySelectionEnabled$: Observable<boolean>;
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
  // activeDrawingScale$: Observable<Scale>;
  // allDrawings$: Observable<Drawing[]>;
  // allScales$: Observable<Scale[]>;
  // allLayers$: Observable<LayerNode[]>;
  // allNewScales$: Observable<Scale[]>;
  // allCalibratedScales$: Observable<Scale[]>;
  // selectedDrawing$: Observable<Drawing>;
  // selectedEstimateId$: Observable<string>;
  // selectedEstimate$: Observable<Estimate>;
  // userId$: Observable<string>;
  // featureFlagData$: Observable<FeatureToggleData>;
  // addCanvasCommand$: Observable<any>;
  // currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  // enableAddersElevation$: Observable<boolean>;
  // enableUnlinkedFeature$: Observable<boolean>;
  // featureSaveOverlays$: Observable<boolean>;
  // activeStyleId$: Observable<string>;
  // canvasSettings$: Observable<CanvasSettings>;
  // activeLayerId$: Observable<string>;
  // isMetric$: Observable<boolean>;
  // isCurrentDrawingScaleIsometric$: Observable<boolean>;
  // selectedSearchId$: Observable<string>;
  // activeDrawingSearches$: Observable<SearchResult[]>;
  // isCountedUpdated$: Observable<boolean>;
  // showFlyoutForCurrentRun$ = of(false);
  // currentAdderOrElevationValue$: Observable<any>;
  // isIndustrySelectionEnabled$: Observable<boolean>;
  // drawingsListFilterText$ = this.drawingsFacade.drawingsListFilterText$;
  // loadAllScales = () => this.drawingsFacade.loadAllScales();
  // selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  // saveCalibratedDrawingScale = (calibratedScale: Scale) =>
  //   this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  // setActiveStyle = (styleId: string) => this.stylesFacade.setActiveStyle(styleId);
  // setActiveLayer = (layerId: string) => this.layersFacade.setActiveLayer(layerId);

  // setSelectedSearchId(searchId: string) {
  //   this.autocountFacade.setSelectedSearchId(searchId);
  // }
  // updateSelectedMatches(matchSelections: MatchSelection[]) {
  //   this.autocountFacade.updateSelectedMatches(matchSelections);
  // }
  // updateCounts(drawingUrl: string, counts: Count[]) {
  //   this.autocountFacade.updateCounts(drawingUrl, counts);
  // }

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private autocountFacade: AutocountFacade,
    private drawingService: DrawingsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private layersFacade: LayersFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private scalesFacade: ScalesFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private stylesFacade: StylesFacade,
    private viewsFacade: ViewsFacade
  ) {
    super();
    this.featureFlagData$ = of();
    this.allDrawings$ = of(this.loadDrawings());
    this.allScales$ = of(this.loadScales());
    this.allLayers$ = this.layersFacade.layers$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$]).pipe(
      map(([scales]) => {
        return scales.filter((scale) => scale.scaleType !== ScaleType.Metric);
      })
    );
    this.selectedDrawing$ = of(this.loadDrawing());
    this.selectedEstimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = of(<Scale>{});
    this.currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

    const environmentFeatures = environment.features;
    this.enableAddersElevation$ = of(environmentFeatures.addersElevation);
    this.enableUnlinkedFeature$ = of(environmentFeatures.manualCountTool || environmentFeatures.lengthTool);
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
    this.isIndustrySelectionEnabled$ = of(false);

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
  private loadDrawings(): Drawing[]{
    let drawing:Drawing[] = [ {
      "id": "5802c243-ecc3-4706-a0a0-74c26289364d",
      "userId": "3dbf7b6e-d412-4741-9bf3-a19c55d48ac9",
      "name": "AutoCountDrawingPage1",
      "originalFileName": "AutoCountDrawingPage1",
      "imagePath": null,
      "pngPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png",
      "pdfPath": null,
      "thumbnailPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
      "estimateId": "676f2833-434f-49f4-81d9-3537c34a69e5",
      "scaleId": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
      "scale": {
        "id": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
        "identifier": null,
        "name": "1\"=1'",
        "screenLength": 1,
        "screenUnitType": "Imperial_Inches",
        "screenUoM": {
          "id": "5786b056abcf3357ba547080",
          "name": "Inches",
          "abbreviation": "In",
          "isMetric": false
        },
        "drawingLength": 1,
        "drawingUnitType": "Imperial_Feet",
        "drawingUoM": {
          "id": "57868145abcf3357ba547073",
          "name": "Feet",
          "abbreviation": "ft",
          "isMetric": false
        },
        "scaleType": 1,
        // "order": 12,
        "createdOn": new Date(),
        "createdBy": null
      },
      "rotation": 0,
      "pageNumber": 0,
      "order": 0,
      "status": 0,
      "createdDate": "2023-05-24T11:01:13.573Z",
      "transformMatrix": null,
      "legend": {
        "position": null,
        "active": false,
        "sortItem": null
      },
      // "isMigratedContent": false,
      "isDigitalDrawing": true,
      drawingStatus: '',
      isConverting: false,
      isNoDrawing: false,
      hasAnnotations: false
    }
  ]
      return drawing;
    }
    private loadScales():Scale[]{
      let scales:Scale[] =  [
       {"id":"5f66116e-cbe4-41ad-8214-1c3b42954c72","identifier":null,"drawingId":null,"name":"1/32\" = 1'","screenLength":0.03125,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"e76d7953-fd33-4f88-a5ab-6b859babc948","identifier":null,"drawingId":null,"name":"1/16\" = 1'","screenLength":0.0625,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","identifier":null,"drawingId":null,"name":"3/32\" = 1'","screenLength":0.09375,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"ac270e4a-c6f6-4ae0-8ebc-275994cce5e8","identifier":null,"drawingId":null,"name":"1/8\" = 1'","screenLength":0.125,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"30235b30-6138-441d-9614-078bb88945d6","identifier":null,"drawingId":null,"name":"3/16\" = 1'","screenLength":0.1875,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"357ae91b-fb07-450c-9c95-5ae9fb67fdf2","identifier":null,"drawingId":null,"name":"1/4\" = 1'","screenLength":0.25,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"c3914ffa-6c0f-457e-add9-22e8c88a8adb","identifier":null,"drawingId":null,"name":"5/16\" = 1'","screenLength":0.3125,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"1a54392f-5345-4980-9316-ec49dfacf2ec","identifier":null,"drawingId":null,"name":"3/8\" = 1'","screenLength":0.375,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"2c9c22c1-2aae-4012-a979-6a6b393c747e","identifier":null,"drawingId":null,"name":"1/2\" = 1'","screenLength":0.5,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"984890c4-83b9-4c5b-8251-794638f1d5ed","identifier":null,"drawingId":null,"name":"5/8\" = 1'","screenLength":0.625,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"2e8e8595-5705-4c69-b355-32165c32cce2","identifier":null,"drawingId":null,"name":"3/4\" = 1'","screenLength":0.75,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"bd347c1a-b6ff-45c9-8b12-506a98de956f","identifier":null,"drawingId":null,"name":"7/8\" = 1'","screenLength":0.875,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":2},
       {"id":"73e57842-8fb9-47a1-ae76-4b201d462d7f","identifier":null,"drawingId":null,"name":"1\"=1'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"a732022d-83cf-4fe4-9e5a-9b39897c5480","identifier":null,"drawingId":null,"name":"1\"=10'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":10.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"259f66f5-facc-4e37-a346-3fdaeda6e605","identifier":null,"drawingId":null,"name":"1\"=20'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":20.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"031eb89b-383f-4562-9492-8cdf88061891","identifier":null,"drawingId":null,"name":"1\"=30'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":30.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"4635f911-715a-401a-b3d9-1bcd84e985ab","identifier":null,"drawingId":null,"name":"1\"=40'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":40.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"748c7393-257d-4147-8ec9-d1b868415daa","identifier":null,"drawingId":null,"name":"1\"=50'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":50.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"971f57b8-7d96-46d5-aa2d-180783ea436e","identifier":null,"drawingId":null,"name":"1\"=60'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":60.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1},
       {"id":"9ff89cb1-2b80-4695-93d2-4b717a65b5c8","identifier":null,"drawingId":null,"name":"1\"=80'","screenLength":1.0,"screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":80.0,"drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1}]
    return scales;
      } 
      private loadDrawing(): Drawing{
        let drawing:Drawing =  {
          "id": "5802c243-ecc3-4706-a0a0-74c26289364d",
          "userId": "3dbf7b6e-d412-4741-9bf3-a19c55d48ac9",
          "name": "AutoCountDrawingPage1",
          "originalFileName": "AutoCountDrawingPage1",
          "imagePath": null,
          "pngPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png",
          "pdfPath": null,
          "thumbnailPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "estimateId": "676f2833-434f-49f4-81d9-3537c34a69e5",
          "scaleId": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
          "scale": {
            "id": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
            "identifier": null,
            "name": "1\"=1'",
            "screenLength": 1,
            "screenUnitType": "Imperial_Inches",
            "screenUoM": {
              "id": "5786b056abcf3357ba547080",
              "name": "Inches",
              "abbreviation": "In",
              "isMetric": false
            },
            "drawingLength": 1,
            "drawingUnitType": "Imperial_Feet",
            "drawingUoM": {
              "id": "57868145abcf3357ba547073",
              "name": "Feet",
              "abbreviation": "ft",
              "isMetric": false
            },
            "scaleType": 1,
            // "order": 12,
            "createdOn": new Date(),
            "createdBy": null
          },
          "rotation": 0,
          "pageNumber": 0,
          "order": 0,
          "status": 0,
          "createdDate": "2023-05-24T11:01:13.573Z",
          "transformMatrix": null,
          "legend": {
            "position": null,
            "active": false,
            "sortItem": null
          },
          // "isMigratedContent": false,
          "isDigitalDrawing": true,
          drawingStatus: '',
          isConverting: false,
          isNoDrawing: false,
          hasAnnotations: false
        }
          return drawing;
        }
    
}
