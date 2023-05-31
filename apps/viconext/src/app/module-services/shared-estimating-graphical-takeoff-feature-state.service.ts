import { Injectable } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, LaborUnits, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, of } from 'rxjs';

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
  allDrawings$ = of(this.loadDrawings());
  allLayers$ = this.layersFacade.layers$;
  allScales$ = this.drawingsFacade.allScales$;
  autoRenameDrawingEnabled$ = of(true);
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
  enableAreaTool$ = of(environment.features.areaTool);
  enableAutoCountTool$ = of(environment.features.autoCountTool);
  enableAutomateTakeoffTool$ = of(environment.features.automateTakeoffTool);
  enableDebugTool$ = of(environment.features.debugTools);
  enableLengthTool$ = of(environment.features.lengthTool);
  enableManualCountTool$ = of(environment.features.manualCountTool);
  enableLegend$ = of(environment.features.drawingLegend);
  enableMergeSplitAnnotations$ = of(environment.features.mergeSplit);
  enableMultiPageRuns$ = of(environment.features.multiPageRuns);
  featureMeasurementSummary$ = of(environment.features.measurementSummary);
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
  getDrawingOverlays = (estimateId: string) => {
    //this.drawingsFacade.getDrawingOverlays('676f2833-434f-49f4-81d9-3537c34a69e5');
  };
  isCountedUpdated$ = of(false);
  isStylesIndustrySelectionEnabled$ = of(true);
  isDrawingsLoaded$ = of(true);
  isDownloadDrawingOverlayInProgress$ = of(false);
  loadAllScales = () => this.loadAllScales();
  replaceDrawingOverlay = (overlay: DrawingOverlay) => this.drawingsFacade.replaceDrawingOverlay(overlay);
  saveCalibratedDrawingScale = (calibratedScale: Scale) => {};
  saveDrawingOverlay = (overlay: DrawingOverlay, onCopyAnnotations: boolean) =>
    this.drawingsFacade.saveDrawingOverlay(overlay, onCopyAnnotations);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing('5802c243-ecc3-4706-a0a0-74c26289364d');
  selectedDrawing$ = of(this.loadDrawing());
  selectedEstimateId$ = of('676f2833-434f-49f4-81d9-3537c34a69e5');
  selectedEstimate$ = of(this.loadEstimate());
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
      style = {
        id: 'default',
        name: 'Default',
        pointStyle: 'circle',
        linePattern: 0,
        pointSize: 3,
        strokeWidth: 3,
        highlighterWidth: 20,
        pointColor: '#084a91',
        fillColor: '#084a91',
        lineColor: '#084a91',
        highlighterColor: '#ffff00',
        transparency: 0,
        industries: [],
        jobId: 'default',
        opacity: 1,
      };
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
    private layersFacade: LayersFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    private canvasStyleMapper: CanvasStyleMapper,
    private estimateFacade : EstimatesFacade
  ) {
    super();
    this.estimateFacade.selectedEstimate$ = of(this.loadEstimate());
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
  private loadDrawing(): Drawing {
    let drawing: Drawing = {
      id: '5802c243-ecc3-4706-a0a0-74c26289364d',
      userId: '3dbf7b6e-d412-4741-9bf3-a19c55d48ac9',
      name: 'AutoCountDrawingPage1',
      originalFileName: 'AutoCountDrawingPage1',
      imagePath: null,
      pngPath: 'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png',
      pdfPath: null,
      thumbnailPath:
        'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png',
      estimateId: '676f2833-434f-49f4-81d9-3537c34a69e5',
      scaleId: '73e57842-8fb9-47a1-ae76-4b201d462d7f',
      scale: {
        id: '73e57842-8fb9-47a1-ae76-4b201d462d7f',
        identifier: null,
        name: '1"=1\'',
        screenLength: 1,
        screenUnitType: 'Imperial_Inches',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 1,
        drawingUnitType: 'Imperial_Feet',
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        scaleType: 1,
        // "order": 12,
        createdOn: new Date(),
        createdBy: null,
      },
      rotation: 0,
      pageNumber: 0,
      order: 0,
      status: 0,
      createdDate: '2023-05-24T11:01:13.573Z',
      transformMatrix: null,
      legend: {
        position: null,
        active: false,
        sortItem: null,
      },
      // "isMigratedContent": false,
      isDigitalDrawing: true,
      drawingStatus: '',
      isConverting: false,
      isNoDrawing: false,
      hasAnnotations: false,
    };
    return drawing;
  }
  private loadDrawings(): Drawing[] {
    let drawing: Drawing[] = [
      {
        id: '5802c243-ecc3-4706-a0a0-74c26289364d',
        userId: '3dbf7b6e-d412-4741-9bf3-a19c55d48ac9',
        name: 'AutoCountDrawingPage1',
        originalFileName: 'AutoCountDrawingPage1',
        imagePath: null,
        pngPath: 'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png',
        pdfPath: null,
        thumbnailPath:
          'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png',
        estimateId: '676f2833-434f-49f4-81d9-3537c34a69e5',
        scaleId: '73e57842-8fb9-47a1-ae76-4b201d462d7f',
        scale: {
          id: '73e57842-8fb9-47a1-ae76-4b201d462d7f',
          identifier: null,
          name: '1"=1\'',
          screenLength: 1,
          screenUnitType: 'Imperial_Inches',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 1,
          drawingUnitType: 'Imperial_Feet',
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
          scaleType: 1,
          // "order": 12,
          createdOn: new Date(),
          createdBy: null,
        },
        rotation: 0,
        pageNumber: 0,
        order: 0,
        status: 0,
        createdDate: '2023-05-24T11:01:13.573Z',
        transformMatrix: null,
        legend: {
          position: null,
          active: false,
          sortItem: null,
        },
        // "isMigratedContent": false,
        isDigitalDrawing: true,
        drawingStatus: '',
        isConverting: false,
        isNoDrawing: false,
        hasAnnotations: false,
      },
    ];
    return drawing;
  }

  private loadScales(): Scale[] {
    let scales: Scale[] = [
      {
        id: '5f66116e-cbe4-41ad-8214-1c3b42954c72',
        identifier: null,
        drawingId: null,
        name: '1/32" = 1\'',
        screenLength: 0.03125,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: 'e76d7953-fd33-4f88-a5ab-6b859babc948',
        identifier: null,
        drawingId: null,
        name: '1/16" = 1\'',
        screenLength: 0.0625,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
        identifier: null,
        drawingId: null,
        name: '3/32" = 1\'',
        screenLength: 0.09375,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: 'ac270e4a-c6f6-4ae0-8ebc-275994cce5e8',
        identifier: null,
        drawingId: null,
        name: '1/8" = 1\'',
        screenLength: 0.125,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '30235b30-6138-441d-9614-078bb88945d6',
        identifier: null,
        drawingId: null,
        name: '3/16" = 1\'',
        screenLength: 0.1875,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '357ae91b-fb07-450c-9c95-5ae9fb67fdf2',
        identifier: null,
        drawingId: null,
        name: '1/4" = 1\'',
        screenLength: 0.25,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: 'c3914ffa-6c0f-457e-add9-22e8c88a8adb',
        identifier: null,
        drawingId: null,
        name: '5/16" = 1\'',
        screenLength: 0.3125,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '1a54392f-5345-4980-9316-ec49dfacf2ec',
        identifier: null,
        drawingId: null,
        name: '3/8" = 1\'',
        screenLength: 0.375,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '2c9c22c1-2aae-4012-a979-6a6b393c747e',
        identifier: null,
        drawingId: null,
        name: '1/2" = 1\'',
        screenLength: 0.5,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '984890c4-83b9-4c5b-8251-794638f1d5ed',
        identifier: null,
        drawingId: null,
        name: '5/8" = 1\'',
        screenLength: 0.625,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '2e8e8595-5705-4c69-b355-32165c32cce2',
        identifier: null,
        drawingId: null,
        name: '3/4" = 1\'',
        screenLength: 0.75,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: 'bd347c1a-b6ff-45c9-8b12-506a98de956f',
        identifier: null,
        drawingId: null,
        name: '7/8" = 1\'',
        screenLength: 0.875,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 2,
      },
      {
        id: '73e57842-8fb9-47a1-ae76-4b201d462d7f',
        identifier: null,
        drawingId: null,
        name: '1"=1\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: 'a732022d-83cf-4fe4-9e5a-9b39897c5480',
        identifier: null,
        drawingId: null,
        name: '1"=10\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 10.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '259f66f5-facc-4e37-a346-3fdaeda6e605',
        identifier: null,
        drawingId: null,
        name: '1"=20\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 20.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '031eb89b-383f-4562-9492-8cdf88061891',
        identifier: null,
        drawingId: null,
        name: '1"=30\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 30.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '4635f911-715a-401a-b3d9-1bcd84e985ab',
        identifier: null,
        drawingId: null,
        name: '1"=40\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 40.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '748c7393-257d-4147-8ec9-d1b868415daa',
        identifier: null,
        drawingId: null,
        name: '1"=50\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 50.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '971f57b8-7d96-46d5-aa2d-180783ea436e',
        identifier: null,
        drawingId: null,
        name: '1"=60\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 60.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
      {
        id: '9ff89cb1-2b80-4695-93d2-4b717a65b5c8',
        identifier: null,
        drawingId: null,
        name: '1"=80\'',
        screenLength: 1.0,
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 80.0,
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
      },
    ];
    return scales;
  }

  private loadEstimate(): Estimate{
    let estimate: Estimate= {
      id: '676f2833-434f-49f4-81d9-3537c34a69e5',
      name: 'CanvasIntegration',
      createdDate: new Date(),
      isDeleted: false,
      projectId: 'zZ0WxCN_Nbo',
      estimateid: '',
      estimatorName: 'Gayathri Manivannan',
      dueDate: null,
      measurementSystem: MeasurementSystem.UsScale,
      laborUnits:LaborUnits.MCAALabor,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: null,
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      status: 'Draft',
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      subJobs: [],
      contentLanguage: 'en',
      version: 2,
      isModelBased: false,
    }
    return estimate;
  }
}
