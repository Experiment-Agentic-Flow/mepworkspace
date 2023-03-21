import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export const environmentProdLocalEu: ISummaryDataAccessConfig = {
    production: true,
    type: 'prod',
    summaryV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2/summary',
    pricingUpdateURI: 'https://euservices.trimbleplatform.com/priceupdates',
    estimateLineItemURI: 'https://euservices.trimbleplatform.com/estimatelineitem',
    estimateLineItemURIV2: 'https://euservices.trimbleplatform.com/estimatelineitem/v2',
    contentProcurementManagerURI: 'https://euservices.trimbleplatform.com/contentprocurementmanager',
};