import { Injectable } from "@angular/core";
import { HcuiEstimatesApi } from "@hcworkspace/hcui/estimates/api";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { Observable } from "rxjs";
import { HcuiEstimatesFacade } from "../+state/estimates.facade";

@Injectable({
    providedIn: 'root',
})
export class HcuiEstimatesApiService implements HcuiEstimatesApi {
    readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;

    constructor(private hcuiEstimatesFacade: HcuiEstimatesFacade) {
        this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    }
}