import { IEnvironment } from './ienvironment';
import { environment as devEnvironment } from './environment.dev';

export const environment: IEnvironment = {
  ...devEnvironment,
  ...{
    envType: 'dev',
    applicationHome: 'assemblies',
    applicationId: 'livecount-next',
    production: false,

    tpaasUrl:
      'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-lc-migration&response_type=code&redirect_uri=',
    productId: 'ec561e48-81a4-4107-94b6-ceb3aadd6e80',
    redirectUrl: 'https://dev-migration-livecountapp.mepdevelopment.com/login',
    consumerKey: 'c77c485c-0f51-4aea-8ef0-5b97398fea58',
    logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',

    applicationSettingsURI: 'https://dev-migration-services.trimbleplatform.ninja/applicationsettings',
    scalesURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings/scales',
    annotationsURI: 'https://dev-migration-services.trimbleplatform.ninja/annotations',
    annotationsStylesURI: 'https://dev-migration-services.trimbleplatform.ninja/annotationsstyles',
    drawingsURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings',
    estimateDataURI: 'https://dev-migration-services.trimbleplatform.ninja/estimatedata/estimate',
    estimateDataURIV2: 'https://dev-migration-services.trimbleplatform.ninja/estimatedata/v2/estimate',
    viewsURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings/view',
  },
};
