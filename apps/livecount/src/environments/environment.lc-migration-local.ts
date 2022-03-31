import { IEnvironment } from './ienvironment';
import { environment as locEnvironment } from "./environment";

export const environment: IEnvironment = {
  ...locEnvironment,
  ...{
    envType: 'dev',
    applicationId: 'livecount-next',
    production: false,

    get applicationSettingsURI() {
      return 'https://dev-services.trimbleplatform.ninja/applicationsettings'
    },
    get scalesURI() {
      return 'https://dev-services.trimbleplatform.ninja/drawings/scales'
    },
    get annotationsURI() {
      return 'https://dev-services.trimbleplatform.ninja/annotations'
    },
    get annotationsStylesURI() {
      return 'https://dev-services.trimbleplatform.ninja/annotationsstyles'
    },
    get drawingsURI() {
      return 'https://dev-services.trimbleplatform.ninja/drawings'
    },
    get estimateDataURI() {
      return 'https://dev-services.trimbleplatform.ninja/estimatedata/estimate';
      // return 'http://localhost:50013/estimatedata/estimate';
    },
  }
};
