import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { StateService } from "@hcworkspace/share";
import { TakeoffSummary } from "libs/summary/src/lib/models/takeoff-summary.model";
import { SummaryFacade } from "@hcworkspace/summary";

@Injectable({ providedIn: 'root' })
export class ShareStateService extends StateService {
  summary$: Observable<TakeoffSummary>;
 
  constructor(summmaryFacade: SummaryFacade) {
    super();
    this.summary$ = summmaryFacade.summary$;    
  }
}
