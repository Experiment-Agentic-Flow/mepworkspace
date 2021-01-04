import { environment as devEnvironment} from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    productId : "e335ab1b-b694-4dab-903b-64ab863a9960",
    redirectUrl : "https://qaquantum-hcui.trimbleplatform.ninja/login",
    consumerKey : "wCTTLsWpG2J_zeJ3pU_yC3kTNVMa",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqaquantum-hcui.trimbleplatform.ninja%3A%2Flogin"
  }
}
