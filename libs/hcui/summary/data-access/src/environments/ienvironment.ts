import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export class IEnvironmentTest implements ISummaryDataAccessConfig {
    production = null;
    type = null;
    summaryV2_URI = null;
    pricingUpdateURI = null;
    estimateLineItemURI = null;
    estimateLineItemURIV2 = null;
    contentProcurementManagerURI = null;
}