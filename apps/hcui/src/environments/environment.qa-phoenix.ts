import { environment as devEnvironment} from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    productId : "751b7c05-1829-4cd0-b3d8-8c93c97f5ea9",
    redirectUrl : "https://qaphoenix-hcui.trimbleplatform.ninja/login",
    consumerKey : "q1MM_grAeBfJVzPDY2sL88SG3a8a",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&commonAuthCallerPath=https%3A%2F%2Fqaphoenix-hcui.trimbleplatform.ninja%3A%2Flogin"
  }
}
