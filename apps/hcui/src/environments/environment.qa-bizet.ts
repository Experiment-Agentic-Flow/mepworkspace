import { environment as devEnvironment} from "./environment.dev";

export const environment = {
  ...devEnvironment,
  ...{
    productId : "productId",
    redirectUrl : "https://qabizet-hcui.trimbleplatform.ninja/login",
    consumerKey : "consumerKey",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqabizet-hcui.trimbleplatform.ninja%3A%2Flogin"
  }
}
