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
  selectedEstimateId$ = of('');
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
    private canvasStyleMapper: CanvasStyleMapper
  ) {
    super();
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
  ///// Mock Data for selected Drawing , Drawings list and Estimate /////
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
  private loadEstimate(): Estimate {
    let estimate: Estimate = {
      id: '676f2833-434f-49f4-81d9-3537c34a69e5',
      name: 'CanvasIntegration',
      createdDate: new Date(),
      isDeleted: false,
      projectId: 'zZ0WxCN_Nbo',
      estimateid: '',
      estimatorName: 'Gayathri Manivannan',
      dueDate: null,
      measurementSystem: MeasurementSystem.UsScale,
      laborUnits: LaborUnits.MCAALabor,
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
    };
    return estimate;
  }
}
