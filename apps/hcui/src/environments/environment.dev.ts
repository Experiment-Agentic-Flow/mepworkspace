import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'all-estimates',
  applicationId: 'mep',
  production: false,
  region: 'NA',
  type: 'dev',
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-hcui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '175d6060-bd9f-4a60-ae51-f00baa1c7537',
  productId: 'c4e42f71-eb61-4a73-8830-e1180d3bf5d4',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  trimbleConnectEnvironment: 'stage',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  features: {
    addersElevation: false,
    settings: true,
    layerTemplates: false,
    automateTakeoffTool: false,
    autoCountTool: false,
    areaTool: false,
    mergeSplit: false,
    multiPageRuns: false,
    debugTools: false,
    craftTableAssemblyTakeoff: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
    isProjectAddressVisible: false,
    showDistributorStock: false,
    showCurrencySymbol: false,
    showRelationsAdditionalColumns: false,
  },
  logRocketKey: 'nrtgow/estimationmepdev',
  termsCommonTag: 'MEP-COMMON',

  ampURI: 'https://ecom-stg.trimblepaas.com/account',
  assembliesURI: 'https://dev-services.trimbleplatform.ninja/assemblyservices',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  consumerURI: 'https://dev-services.trimbleplatform.ninja/estimates/consumer',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects/project',
  favoriteURI: 'https://dev-services.trimbleplatform.ninja/inventories/favorite',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  ipServiceURI: 'https://api.ipify.org?format=json',
  itemManagerFolderURI: 'https://dev-services.trimbleplatform.ninja/inventories/folder',
  itemManagerPartURI: 'https://dev-services.trimbleplatform.ninja/inventories/part',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  lmpURI: 'https://lmp-stg.mepdevelopment.com',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  myTrimbleURI: 'https://sit.my.trimblecloud.com',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  toolsURI: '',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  trimbleEcom:
    'https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
  workbenchRegionsIndustries: <RegionIndustries[]>[
    { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
  ],

  mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails',

  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'suppliertoaddress_dev@mailinator.com',
  requestSupplierToName: 'Supplier To Name',
};
