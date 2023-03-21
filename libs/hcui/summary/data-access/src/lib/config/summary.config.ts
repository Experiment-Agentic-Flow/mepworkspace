// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.

export interface ISummaryDataAccessConfig {
  production: boolean;
  type: string;
  summaryV2_URI: string;
  pricingUpdateURI: string;
  estimateLineItemURI: string;
  estimateLineItemURIV2: string;
  contentProcurementManagerURI: string;
}
