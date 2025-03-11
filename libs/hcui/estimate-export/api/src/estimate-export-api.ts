import { Estimate } from "@hcworkspace/shared/estimating/estimates/model";

/**
 * `HcuiEstimatesExportApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiEstimateExportApi {
    abstract exportEstimate(selectedEstimate: Estimate);
    
}