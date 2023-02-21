import { environment as devEnvironment } from "./environment.dev";
import { Product } from '@hcworkspace/shared/platform/mep-license/data-access';
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    tpaasUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_willow_qa&response_type=code&redirect_uri=",
    productId: "e871042d-cfcc-42d4-80f5-72693bd5f7e5",
    redirectUrl: "https://qawillow-hcui.trimbleplatform.ninja/login",
    consumerKey: "6d514d57-87e1-4562-b0b2-2c97c412610f",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout",
    trialproductSKUs: [
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
  }
}
