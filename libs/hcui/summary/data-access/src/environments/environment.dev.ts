import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export const environmentDev: ISummaryDataAccessConfig = {
    production: false,
    type: 'dev',
    summaryV2_URI: 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary',
    pricingUpdateURI: 'https://dev-services.trimbleplatform.ninja/priceupdates',
    estimateLineItemURI: 'https://dev-services.trimbleplatform.ninja/estimatelineitem',
    estimateLineItemURIV2: 'https://dev-services.trimbleplatform.ninja/estimatelineitem/v2',
    contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
};