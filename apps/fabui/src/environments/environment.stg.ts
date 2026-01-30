import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: false,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-fabui.mepdevelopment.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: 'ce730b65-9ae4-4762-be2e-b0018e908898',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'stg',
  region: 'NA',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://stg-corsaapi.mepdevelopment.net/corsaservice',
  newRelicScriptPath: 'assets/scripts/newRelicStgScript.js',
};
