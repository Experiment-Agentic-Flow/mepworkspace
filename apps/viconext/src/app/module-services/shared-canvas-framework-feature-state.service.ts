import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasStyle } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, Legend } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasSettings,
  defaultData,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkFeatureStateService extends StateService {
  // enableMergeSplitAnnotations$: Observable<boolean>;
  // enableManualCountTool$: Observable<boolean>;
  // enableLengthTool$: Observable<boolean>;
  // enableAutoCountTool$: Observable<boolean>;
  // enableAutomateTakeoffTool$: Observable<boolean>;
  // enableAreaTool$: Observable<boolean>;
  // polarSettings$: Observable<PolarSettings>;
  // enableLegend$: Observable<boolean>;
  // selectedOrDefaultStyle$: Observable<CanvasStyle>;
  // enableAddersElevation$: Observable<boolean>;
  // canvasSettings$: Observable<CanvasSettings>;
  // showSegmentLength$: Observable<boolean>;
  // showVerticalLength$: Observable<string>;
  // enableMultiPageRuns$: Observable<boolean>;
  // showPointText$: Observable<string>;
  // selectedDrawing$: Observable<Drawing>;
  // enableDebugTool$: Observable<boolean>;
  // keyboardShortcuts$: Observable<KeyboardShortcuts>;
  // featureMeasurementSummary$: Observable<boolean>;
  // enableRenderPDFOnCanvas$: Observable<boolean>;

  constructor(
    // private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    // private stylesFacade: StylesFacade,
    // private layersFacade: LayersFacade,
    // private drawingsFacade: DrawingsFacade,
    // private canvasStyleMapper: CanvasStyleMapper
  ) {
    super();
  //   const environmentFeatures = environment.features;
  //   this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;

  //   this.enableMergeSplitAnnotations$ = of(environmentFeatures.mergeSplit);
  //   this.enableManualCountTool$ = of(environmentFeatures.manualCountTool);
  //   this.enableLengthTool$ = of(environmentFeatures.lengthTool);
  //   this.enableAutoCountTool$ = of(environmentFeatures.autoCountTool);
  //   this.enableAutomateTakeoffTool$ = of(environmentFeatures.automateTakeoffTool);
  //   this.enableAreaTool$ = of(environmentFeatures.areaTool);
  //   this.enableLegend$ =of(environmentFeatures.drawingLegend);
  //   this.enableAddersElevation$ = of(environmentFeatures.addersElevation);
  //   this.enableMultiPageRuns$ = of(environmentFeatures.multiPageRuns);
  //   this.enableDebugTool$ = of(environmentFeatures.debugTools);

  //   this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
  //     map((userSettings) => userSettings?.canvasSettings ?? (defaultData.canvasSettings as CanvasSettings))
  //   );
  //   this.polarSettings$ = of(this.polarSettings());

  //   this.showSegmentLength$ = combineLatest([
  //     this.canvasSettings$.pipe(pluck('showSegmentLength')),
  //     this.drawingsFacade.selectedDrawing$.pipe(pluck('scale', 'scaleType')),
  //   ]).pipe(
  //     map(([selectedSegmentLength, scaleType]) => {
  //       return selectedSegmentLength === SegmentLengths.showWhenSelected && scaleType !== ScaleType.NoScale;
  //     })
  //   );
  //   this.showVerticalLength$ = this.canvasSettings$.pipe(pluck('showVerticalLength'));
  //   this.showPointText$ = this.canvasSettings$.pipe(pluck('showPointText'));

  //   this.selectedOrDefaultStyle$ = combineLatest([
  //     this.stylesFacade.activeStyle$,
  //     this.layersFacade.activeLayerId$,
  //   ]).pipe(
  //     map(([style, layerId]) => {
  //       layerId = "default";
  //       style = {
  //           "id": "default",
  //           "name": "Default",
  //           "pointStyle": "circle",
  //           "linePattern": 0,
  //           "pointSize": 3,
  //           "strokeWidth": 3,
  //           "highlighterWidth": 20,
  //           "pointColor": "#084a91",
  //           "fillColor": "#084a91",
  //           "lineColor": "#084a91",
  //           "highlighterColor": "#ffff00",
  //           "transparency": 0,
  //           "industries": [],
  //           "jobId": "default",
  //           "opacity": 1
  //       }        
  //       const canvasStyle = this.canvasStyleMapper.mapToCanvasProperties(style);
  //       return {
  //         ...canvasStyle,
  //         layerId,
  //       };
  //     })
  //   );

  //   this.keyboardShortcuts$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
  //     map((settings) => settings?.keyboardShortcuts as KeyboardShortcuts)
  //   );
  //   this.featureMeasurementSummary$ = of(environmentFeatures.measurementSummary);

  //   this.enableRenderPDFOnCanvas$ = of(environmentFeatures.renderPDFOnCanvas);
  // }

  // saveLegend(drawingId: string, legend: Legend) {
  //   this.drawingsFacade.saveLegend(drawingId, legend);
  // }

  // selectNextDrawing() {
  //   this.drawingsFacade.nextDrawing();
  // }

  // selectPreviousDrawing() {
  //   this.drawingsFacade.previousDrawing();
  // }

  // selectPreviouslySelectedDrawing(): void {
  //   this.drawingsFacade.selectPreviouslySelectedDrawing();
  // }

  // selectNextSelectedDrawing(): void {
  //   this.drawingsFacade.selectNextSelectedDrawing();
  // }

  // linkAnnotationGroup() {
  //   throw new Error('linkAnnotationGroup is not implemented');
  // }
  // polarSettings(): PolarSettings{
  //   let polarSettings : PolarSettings={
  //     polarCountEnabled: true,
  //     angleInterval:5
  //   }
  //   return polarSettings; 
  // }
}
}