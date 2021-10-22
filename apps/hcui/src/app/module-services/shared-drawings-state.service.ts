import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access'
import { environment } from '../../environments/environment';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean>;
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  enableNewDrawingList$: Observable<boolean>;
  enableNewScales$: Observable<boolean>;
  userId$: Observable<string>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  featureScheduleItems$: Observable<boolean>;
  featureServerlessConversion$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  featureNewApplicationNavigation$: Observable<boolean>;
  drawingsConvertURI = this.config.drawingsConvertURI;

  constructor(
    private takeoffService: TakeoffService,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private estimatesFacade: EstimatesFacade,
    private config: DrawingsDataAccessConfig
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.enableNewScales$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales));
    this.enableNewDrawingList$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.selectedEstimateLoaded$ = this.estimatesFacade.selectedEstimateLoaded$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.featureFlags$ = this.licenseFacade.featureFlagData$;
    this.physicalDrawings$ = this.estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.isSelectedEstimateImperial$ = this.estimatesFacade.isSelectedEstimateImperial$;
    this.selectedPhysicalDrawing$ = this.estimatesFacade.selectedPhysicalDrawing$;
    this.selectedPhysicalDrawingId$ = this.estimatesFacade.selectedPhysicalDrawingId$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.featureScheduleItems$ = this.licenseFacade.featureScheduleItems$;
    this.featureServerlessConversion$ = licenseFacade.featureServerlessConversion$;
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.enableNewDrawingList$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    //TODO: This kind of logics we can move into corresponding service/facade itself as we are using
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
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
