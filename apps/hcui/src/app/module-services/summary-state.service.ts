import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { EstimatesFacade, AuthFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/summary";

@Injectable({ providedIn: 'root' })
export class SummaryStateService extends StateService {
  datePriceUpdateAvailable$: Observable<Date>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;

  constructor(estimatesFacade: EstimatesFacade, authFacade: AuthFacade) {
    super();

    this.selectedEstimateId$ = estimatesFacade.selectedEstimates$.pipe(map(estimate => estimate.id));
    this.datePriceUpdateAvailable$ = estimatesFacade.selectedEstimates$.pipe(map(e => e.datePriceUpdateAvailable));
    this.userId$ = authFacade.userId$
  }
}