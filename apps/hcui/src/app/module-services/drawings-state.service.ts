import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { EstimatesFacade, AuthFacade, TakeoffFacade, TakeoffService } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/drawings";

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;

  constructor(
    estimatesFacade: EstimatesFacade,
    private authFacade: AuthFacade,
    private takeoffService: TakeoffService) {

    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.accessToken$ = authFacade.token$;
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
