import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { environment } from '../../environments/environment';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { map } from 'rxjs/operators';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  userId$: Observable<string>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  drawingsConvertURI = this.config.drawingsConvertURI;
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  featureServerlessConversion$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  isometricScale$: Observable<boolean>;
  isMetric$: Observable<boolean>;
  useTrimbleConversionService$: Observable<boolean>;
  enableDetachedWindows$: Observable<boolean>;
  drawingExportDisabled$: Observable<boolean>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private config: DrawingsDataAccessConfig,
    private licenseFacade: LicenseFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.selectedEstimateLoaded$ = this.estimatesFacade.selectedEstimateLoaded$;
    this.featureFlags$ = this.licenseFacade.featureFlagData$;
    this.physicalDrawings$ = this.estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.isSelectedEstimateImperial$ = this.estimatesFacade.isSelectedEstimateImperial$;
    this.selectedPhysicalDrawing$ = this.estimatesFacade.selectedPhysicalDrawing$;
    this.selectedPhysicalDrawingId$ = this.estimatesFacade.selectedPhysicalDrawingId$;
    this.featureServerlessConversion$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_ServerlessConversion));
    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));
    this.isMetric$ = this.estimatesFacade.isMetric$;
    this.useTrimbleConversionService$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_TrimbleConversionService));
    this.enableDetachedWindows$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DetachedWindows || environmentFeatures.detachedWindows));
    this.drawingExportDisabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => !(data.TruEst_LC_DrawingExport || environmentFeatures.drawingExport)));

  }

  canDeleteDrawing(id: string): Observable<boolean> {
    // TODO: the takeoffService will be injected on Graphical takeoff component
    //return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
    return of(false);
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  clearToken() {
    this.mepAuthenticateFacade.clearToken();
  }

  saveEstimate(estimate: Estimate) {
    this.estimatesFacade.editEstimate(estimate);
  }

  loadEstimate(id: string) {
    this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  loadAnnotationsForDrawing(id) {
    this.annotationsFacade.loadAnnotationsForDrawing(id)
  }
}
