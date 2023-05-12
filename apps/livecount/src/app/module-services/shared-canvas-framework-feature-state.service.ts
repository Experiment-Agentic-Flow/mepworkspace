import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, Legend } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkFeatureStateService extends StateService {
  enableMergeSplitAnnotations$: Observable<boolean>;
  enableManualCountTool$: Observable<boolean>;
  enableLengthTool$: Observable<boolean>;
  enableAutoCountTool$: Observable<boolean>;
  enableAutomateTakeoffTool$: Observable<boolean>;
  enableAreaTool$: Observable<boolean>;
  enableLegend$: Observable<boolean>;
  enableAddersElevation$: Observable<boolean>;
  canvasSettings$: Observable<CanvasSettings>;
  enableMultiPageRuns$: Observable<boolean>;
  selectedDrawing$: Observable<Drawing>;
  enableDebugTool$: Observable<boolean>;
  featureMeasurementSummary$: Observable<boolean>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;

    this.enableMergeSplitAnnotations$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MergeSplitAnnotations || environmentFeatures.mergeSplit)
    );
    this.enableManualCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_ManualCountAnnotation || environmentFeatures.manualCountTool)
    );
    this.enableLengthTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_LengthAnnotation || environmentFeatures.lengthTool)
    );
    this.enableAutoCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AutoCount || environmentFeatures.autoCountTool)
    );
    this.enableAutomateTakeoffTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_2DCanvas_AutomateTakeoff || environmentFeatures.automateTakeoffTool)
    );
    this.enableAreaTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AreaAnnotation || environmentFeatures.areaTool)
    );
    this.enableLegend$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DrawingLegend || environmentFeatures.drawingLegend)
    );
    this.enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.enableMultiPageRuns$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MultiPageRuns || environmentFeatures.multiPageRuns)
    );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((userSettings) => userSettings?.canvasSettings ?? (defaultData.canvasSettings as CanvasSettings))
    );

    this.enableDebugTool$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_DebugTools || environmentFeatures.debugTools)
    );

    this.featureMeasurementSummary$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_MeasurementSummary || environmentFeatures.measurementSummary)
    );
  }

  saveLegend(drawingId: string, legend: Legend) {
    this.drawingsFacade.saveLegend(drawingId, legend);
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

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }
}
