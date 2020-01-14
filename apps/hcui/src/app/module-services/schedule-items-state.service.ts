import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/schedule-items";
import { EstimatesFacade } from "@hcworkspace/persist";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class ScheduleItemsStateService extends StateService {
  selectedEstimateId$: Observable<string>;

  constructor(estimatesFacade: EstimatesFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
  }
}