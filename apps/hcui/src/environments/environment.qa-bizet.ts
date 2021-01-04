import { environment as devEnvironment} from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    productId : "0d52e276-6973-4fad-992d-6049065162c8",
    redirectUrl : "https://qabizet-hcui.trimbleplatform.ninja/login",
    consumerKey : "UTNbRjiiwhkDy7JLidmTExfHymQa",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqabizet-hcui.trimbleplatform.ninja%3A%2Flogin"
  }
}
