import { Injectable } from "@angular/core";
import { HcuiEstimatesApi } from "@hcworkspace/hcui/estimates/api";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import { hcuiEstimatesQuery } from "../+state/estimates.selectors";

@Injectable({
    providedIn: 'root',
})
export class HcuiEstimatesApiService implements HcuiEstimatesApi {
    readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;

    constructor(store: Store) {
        this.estimateWbsTreeList$ = store.select(hcuiEstimatesQuery.getWbsTreeList);
    }
}