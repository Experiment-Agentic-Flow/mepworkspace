import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { map, take } from "rxjs/operators";

import { EstimatesFacade, AuthFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/summary";

@Injectable({ providedIn: 'root' })
export class SummaryStateService extends StateService {
  datePriceUpdateAvailable$: Observable<Date>;
  isPriceUpdateAvailable$: Observable<Boolean>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  userName$: Observable<string>;
  userEmail$: Observable<string>;
 
  constructor(estimatesFacade: EstimatesFacade, authFacade: AuthFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.sessionToken$ = authFacade.sessionToken$;
    
    this.datePriceUpdateAvailable$ = estimatesFacade.selectedEstimates$.pipe(
      take(1),
      map(e => e.datePriceUpdateAvailable));
    this.isPriceUpdateAvailable$ = estimatesFacade.selectedEstimates$.pipe(
      take(1),
      map(e => e.priceUpdateAvailable));
    this.userId$ = authFacade.userId$
  }
}
