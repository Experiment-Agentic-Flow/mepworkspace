import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// Helper function for testability - can be mocked in tests
export const getWindowHostname = (): string => {
  return window?.location?.hostname || '';
};

// Helper to check environment - exported for testing
export const isStageEnvironment = (): boolean => {
  return getWindowHostname().includes('stg-vendorweb3d');
};

// As both the staging (stg) and QA environments use the same build,  
// we need to check which host the user is on to handle redirects accordingly.  
export const getEnvironmentConfig = (isStageParam?: boolean): IEnvironment => {
  const isStage = isStageParam !== undefined ? isStageParam : isStageEnvironment();
  
  return {
    applicationHome: 'projects',
    applicationId: 'vendorweb3d',
    applicationName: 'VendorWeb3D',
    aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-2',
    clientIdQ: '&client_id=',
    consumerKey: isStage ? '17961390-ecdf-45f9-a9b3-289aca95c00b' : 'a3f1e44a-e642-4f25-993a-f7f23750f6a0',
    featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
    licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-3D-FERG-C-SU', licenseType: LicenseType.EmsNamed }],
    logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
    productId: isStage ? '58fa4534-8938-47e1-a877-35e0a2c9d436' : '57f30bf5-affb-4388-be70-69298e8c97d0',
    production: false,
    redirectUrl: isStage
      ? 'https://stg-vendorweb3d.mepdevelopment.net/login'
      : 'https://qa-vendorweb3d.mepdevelopment.net/login',
    region: 'NA',
    termsCommonTag: 'MEP-COMMON',
    tpaasUrl: isStage
      ? 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_vendorweb3d_stg&response_type=code&redirect_uri='
      : 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_vendorweb3d_qa&response_type=code&redirect_uri=',
    type: 'stg',
    features: {
      showBreadcrumbs: false,
      useLicenseV4: LicenseV4Using.Off,
      isProjectAddressVisible: true,
      showDistributorStock: true,
      showCurrencySymbol: true,
      showRelationsAdditionalColumns: true,
      allowBasicAccessForUsersWithoutLicense: true
    },
  };
};

export const environment: IEnvironment = getEnvironmentConfig();
