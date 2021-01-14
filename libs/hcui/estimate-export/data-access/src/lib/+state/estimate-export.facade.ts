import { Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { Store } from "@ngrx/store";
import { ReadExportEstimateTemplate } from "./estimate-export.actions";
import { CloseoutPartialState } from './../../../../../closeout/data-access/src/lib/+state/closeout.reducer';
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class EstimateExportFacade {
  constructor(private store: Store<CloseoutPartialState>) {}


exportEstimate(selectedEstimate: Estimate) {
  this.store.dispatch(new ReadExportEstimateTemplate(selectedEstimate));
  }
}
