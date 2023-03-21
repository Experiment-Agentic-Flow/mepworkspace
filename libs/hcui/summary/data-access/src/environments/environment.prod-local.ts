import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export const environmentProdLocal: ISummaryDataAccessConfig = {
    production: true,
    type: 'prod',
    summaryV2_URI: 'https://services.trimbleplatform.com/takeoffs/V2/summary',
    pricingUpdateURI: 'https://services.trimbleplatform.com/priceupdates',
    estimateLineItemURI: 'https://services.trimbleplatform.com/estimatelineitem',
    estimateLineItemURIV2: 'https://services.trimbleplatform.com/estimatelineitem/v2',
    contentProcurementManagerURI: 'https://services.trimbleplatform.com/contentprocurementmanager',
};