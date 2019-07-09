import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { EstimatesFacade, AuthFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/drawings";

@Injectable({ providedIn: 'root' })
export class DrawingsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  authToken$: Observable<string>;

  constructor(estimatesFacade: EstimatesFacade, private authFacade: AuthFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.authToken$ = authFacade.token$;
  }

  clearSession() {
    this.authFacade.clearSession();
  }
}