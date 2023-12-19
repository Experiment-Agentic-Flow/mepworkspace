import { environment as devEnvironment } from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    envName: "dev",
    tpaasUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_beethoven_qa&response_type=code&redirect_uri=",
    productId: "a5e27c1b-3a91-47b0-8e71-0fce0fd40e98",
    redirectUrl: "https://qabeethoven-hcui.trimbleplatform.ninja/login",
    consumerKey: "1bb1788d-7d86-4caf-9a26-d5571f81d691",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout",
    trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fqabeethoven-hcui.trimbleplatform.ninja",
  }
}
