import { IEnvironment } from './ienvironment';
import { environment as locEnvironment } from './environment';

export const environment: IEnvironment = {
  ...locEnvironment,
  ...{
    envType: 'dev',
    applicationHome: 'assemblies',
    applicationId: 'livecount-next',
    production: false,

    applicationSettingsURI: 'https://dev-migration-services.trimbleplatform.ninja/applicationsettings',
    scalesURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings/scales',
    annotationsURI: 'https://dev-migration-services.trimbleplatform.ninja/annotations',
    annotationsStylesURI: 'https://dev-migration-services.trimbleplatform.ninja/annotationsstyles',
    drawingsURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings',
    viewsURI: 'https://dev-migration-services.trimbleplatform.ninja/drawings/view',

    get estimateDataURI() {
      return 'https://dev-migration-services.trimbleplatform.ninja/estimatedata/estimate';
      // return 'http://localhost:50013/estimatedata/estimate';
    },

    get estimateDataURIV2() {
      return 'https://dev-migration-services.trimbleplatform.ninja/estimatedata/v2/estimate';
      // return 'http://localhost:50013/estimatedata/v2/estimate';
    },
  },
};
