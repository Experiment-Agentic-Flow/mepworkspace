import { environment as devEnvironment } from "./environment.dev";
import { Product } from "@hcworkspace/data-models/estimate-models";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    tpassUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_willow_qa&response_type=code&redirect_uri=",
    productId: "e871042d-cfcc-42d4-80f5-72693bd5f7e5",
    redirectUrl: "https://qawillow-hcui.trimbleplatform.ninja/login",
    consumerKey: "6d514d57-87e1-4562-b0b2-2c97c412610f",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin",
    trialproductSKUs: [
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
  }
}
