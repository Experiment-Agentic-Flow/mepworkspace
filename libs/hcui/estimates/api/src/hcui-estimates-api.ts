import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { PhysicalDrawing } from "@hcworkspace/shared/estimating/estimates/model";
import { Observable } from "rxjs";

/**
 * `HcuiEstimatesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiEstimatesApi {

    estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
    currencySymbol$: Observable<string>;
    selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
    abstract setIsOnManageEstimate(isOnManageEstimate: boolean);
    isOnManageEstimate$: Observable<boolean>;

}