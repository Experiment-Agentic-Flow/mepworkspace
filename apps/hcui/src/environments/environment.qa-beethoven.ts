import { environment as devEnvironment} from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    productId : "3f7d2578-b094-49c6-9151-c3835f18672b",
    redirectUrl : "https://qabeethoven-hcui.trimbleplatform.ninja/login",
    consumerKey : "os_Gtd0upJVSNPOVZP1ENxIn7g4a",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqabeethoven-hcui.trimbleplatform.ninja%3A%2Flogin",
    trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fqabeethoven-hcui.trimbleplatform.ninja"
  }
}
