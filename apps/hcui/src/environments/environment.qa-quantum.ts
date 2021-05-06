import { environment as devEnvironment } from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    tpassUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_quantum_qa&response_type=code&redirect_uri=",
    productId: "7571a341-1aaa-4a1c-9690-2e4a93373cc8",
    redirectUrl: "https://qaquantum-hcui.trimbleplatform.ninja/login",
    consumerKey: "6e9de9fc-1ad7-4fce-a63f-4a896f7e5cea",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin",
  }
}
