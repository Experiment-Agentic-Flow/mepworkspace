import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { Observable } from "rxjs";

/**
 * `HcuiEstimatesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiEstimatesApi {

    estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
    currencySymbol$: Observable<string>;
}