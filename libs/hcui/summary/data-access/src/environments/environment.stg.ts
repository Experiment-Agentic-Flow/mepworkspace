import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export const environmentStg: ISummaryDataAccessConfig = {
    production: true,
    type: 'stg',
    summaryV2_URI: 'https://stg-services.trimbleplatform.ninja/takeoffs/V2/summary',
    pricingUpdateURI: 'https://stg-services.trimbleplatform.ninja/priceupdates',
    estimateLineItemURI: 'https://stg-services.trimbleplatform.ninja/estimatelineitem',
    estimateLineItemURIV2: 'https://stg-services.trimbleplatform.ninja/estimatelineitem/v2',
    contentProcurementManagerURI: 'https://stg-services.trimbleplatform.ninja/contentprocurementmanager',
};