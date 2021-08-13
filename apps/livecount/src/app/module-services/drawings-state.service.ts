import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/drawings/feature';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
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
  featureNewEstimates$: Observable<boolean>;
  enableNewDrawingList$: Observable<boolean>;
  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade //private takeoffService: TakeoffService
  ) {
    super();
    const environmentFeatures = environment.features;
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
    this.featureNewApplicationNavigation$ = of(false);
    this.featureServerlessConversion$ = this.licenseFacade.featureServerlessConversion$;
    this.enableNewDrawingList$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
  }

  clearToken() {
    this.mepAuthenticateFacade.clearToken();
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    // TODO: the takeoffService will be injected on Graphical takeoff component
    //return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
    return of(false);
  }

  saveEstimate(estimate: Estimate, featureScheduleItems: boolean, isNewEstimatesFeatureEnabled: boolean) {
    this.estimatesFacade.editEstimate(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled);
  }

  loadEstimate(id: string) {
    this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }
}
