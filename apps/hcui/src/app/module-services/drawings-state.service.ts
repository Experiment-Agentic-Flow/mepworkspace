import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { AuthFacade, LicenseFacade} from "@hcworkspace/persist";
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from "@hcworkspace/drawings";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffService } from "@hcworkspace/hcui/takeoff/data-access";
import { HideSystemsService } from "../services/hide-systems.service";

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  accessToken$: Observable<string>;
  isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  hideSystems$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private authFacade: AuthFacade,
    private takeoffService: TakeoffService,
    private hideSystemsService: HideSystemsService) {

    super();
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimates$;
    this.selectedEstimateLoaded$ = this.estimatesFacade.selectedEstimateLoaded$;
    this.accessToken$ = authFacade.token$;
    this.featureFlags$ = licenseFacade.featureFlagData$;
    this.physicalDrawings$ = estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.isSelectedEstimateImperial$ = estimatesFacade.isSelectedEstimateImperial$;
    this.selectedPhysicalDrawing$ = estimatesFacade.selectedPhysicalDrawing$;
    this.selectedPhysicalDrawingId$ = estimatesFacade.selectedPhysicalDrawingId$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    }

  clearSession() {
    this.authFacade.clearSession();
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(
      map(takeoff => takeoff.auditList.length < 1)
    );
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
}
