import { environment as devEnvironment } from "./environment.dev";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    type: "dev",
    tpassUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_phoenix_qa&response_type=code&redirect_uri=",
    productId: "0df6c19c-8962-426d-ac92-2aa90cadb627",
    redirectUrl: "https://qaphoenix-hcui.trimbleplatform.ninja/login",
    consumerKey: "4b7c1359-3cbd-418d-a36d-3845d6c828f4",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin",
  }
}
