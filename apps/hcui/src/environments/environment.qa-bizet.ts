import { environment as devEnvironment } from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    envName: "dev",
    tpaasUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_bizet_qa&response_type=code&redirect_uri=",
    productId: "80a97684-5e16-4e4d-876c-2aa3690a8b3f",
    redirectUrl: "https://qabizet-hcui.trimbleplatform.ninja/login",
    consumerKey: "b3891559-dd22-47f6-a172-a182aca781ed",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout",
  }
}
