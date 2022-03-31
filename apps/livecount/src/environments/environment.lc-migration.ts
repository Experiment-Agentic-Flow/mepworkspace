import { IEnvironment } from './ienvironment';
import { environment as devEnvironment } from "./environment.dev";

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    envType: 'dev',
    applicationId: 'livecount-next',
    production: false,

    tpaasUrl: "https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-lc-migration&response_type=code&redirect_uri=",
    productId: "ec561e48-81a4-4107-94b6-ceb3aadd6e80",
    redirectUrl: 'https://dev-migration-livecount.mepdevelopment.com/login',
    consumerKey: "c77c485c-0f51-4aea-8ef0-5b97398fea58",
    logoutUrl: "https://stage.id.trimblecloud.com/oauth/logout",

    get applicationSettingsURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/applicationsettings'
    },
    get scalesURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/drawings/scales'
    },
    get annotationsURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/annotations'
    },
    get annotationsStylesURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/annotationsstyles'
    },
    get drawingsURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/drawings'
    },
    get estimateDataURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/estimatedata/estimate';
      // return 'http://localhost:50013/estimatedata/estimate';
    },
  }
};
