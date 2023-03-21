import { ISummaryDataAccessConfig } from "../lib/config/summary.config";

export const environment: ISummaryDataAccessConfig = {
    production: false,
    type: 'dev',
    get summaryV2_URI() {
        return 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary';
        //return 'http://localhost:49792/takeoffs/v2/summary';
    },
    get pricingUpdateURI() {
        return 'https://dev-services.trimbleplatform.ninja/priceupdates';
        //return "http://localhost:49769/priceupdates";
    },
    get estimateLineItemURI() {
        return 'https://dev-services.trimbleplatform.ninja/estimatelineitem';
        //return "http://localhost:50649/estimatelineitem";
    },
    get estimateLineItemURIV2() {
        return 'https://dev-services.trimbleplatform.ninja/estimatelineitem/v2';
        //return "http://localhost:50649/estimatelineitem/v2";
    },
    contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
};