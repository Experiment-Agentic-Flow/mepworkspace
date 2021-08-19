import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/drawings/feature';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  featureScheduleItems$: Observable<boolean>;
  featureServerlessConversion$: Observable<boolean>;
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
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private takeoffService: TakeoffService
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
    this.featureServerlessConversion$ = licenseFacade.featureServerlessConversion$;
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.featureNewEstimates$ = this.licenseFacade.featureNewEstimates$;
    this.enableNewDrawingList$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
  }

  clearToken() {
    this.mepAuthenticateFacade.clearToken();
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    //TODO: This kind of logics we can move into corresponding service/facade itself as we are using
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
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
