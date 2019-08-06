import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { EstimatesFacade, AuthFacade, TakeoffService, LicenseFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/drawings";

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
  featureFlags$: Observable<any>;
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;

  constructor(
    licenseFacade: LicenseFacade,
    estimatesFacade: EstimatesFacade,
    private authFacade: AuthFacade,
    private takeoffService: TakeoffService) {

    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.accessToken$ = authFacade.token$;
    this.featureFlags$ = licenseFacade.featureFlagData$;
  }

  clearSession() {
    this.authFacade.clearSession();
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return this.takeoffService.getAllTakeoffByDrawingId(id).pipe(
      map(takeoff => takeoff.length < 1)
    );
  }
}
