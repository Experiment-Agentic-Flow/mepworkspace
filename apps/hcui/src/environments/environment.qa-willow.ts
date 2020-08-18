import { environment as devEnvironment} from "./environment.dev";
import { Product } from "@hcworkspace/data-models/estimate-models";

export const environment = {
  ...devEnvironment,
  ...{
    productId : "9726f25b-067f-43f2-9fd9-920c1522783d",
    redirectUrl : "https://qawillow-hcui.trimbleplatform.ninja/login",
    consumerKey : "llLvb5kGA9WwV6K2wV8hl0mBAdga",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqawillow-hcui.trimbleplatform.ninja%3A%2Flogin",
    trialproductSKUs: [
      // <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
  }
}
