import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { environment } from '../../environments/environment';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  featureServerlessConversion$: Observable<boolean>;
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  featureScheduleItems$: Observable<boolean>;
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  accessToken$: Observable<string>;
  isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  userId$: Observable<string>;
  featureNewApplicationNavigation$: Observable<boolean>;
  lcFeatures$: Observable<boolean> = of(true);
  enableNewScales$: Observable<boolean> = of(true);
  enableNewDrawingList$: Observable<boolean> = of(true);
  drawingsConvertURI = this.config.drawingsConvertURI;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private estimatesFacade: EstimatesFacade,
    private config: DrawingsDataAccessConfig,
    private licenseFacade: LicenseFacade,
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
    this.featureScheduleItems$ = this.licenseFacade.featureScheduleItems$;
    this.featureNewApplicationNavigation$ = of(false);
    this.featureServerlessConversion$ = this.licenseFacade.featureServerlessConversion$;
    this.enableNewDrawingList$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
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

  saveEstimate(estimate: Estimate, featureScheduleItems: boolean) {
    this.estimatesFacade.editEstimate(estimate, featureScheduleItems);
  }

  loadEstimate(id: string) {
    this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }
}
