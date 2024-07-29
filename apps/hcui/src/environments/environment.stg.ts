import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'all-estimates',
  applicationId: 'mep',
  production: true,
  region: 'NA',
  type: 'stg',
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-hcui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '48af96a3-ad5a-46e7-89b2-268c66fccb08',
  productId: 'ac3878df-b778-447d-9495-5c3903e795cb',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  trimbleConnectEnvironment: 'stage',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  features: {
    addersElevation: false,
    settings: true,
    layerTemplates: false,
    autoCountTool: false,
    automateTakeoffTool: false,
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
  logRocketKey: 'nrtgow/estimationmepstg',
  termsCommonTag: 'MEP-COMMON',

  ampURI: 'https://ecom-stg.trimblepaas.com/account',
  assembliesURI: 'https://stg-services.trimbleplatform.ninja/assemblyservices',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  consumerURI: 'https://stg-services.trimbleplatform.ninja/estimates/consumer',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.stage.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.stage.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  extendedProjectsURI: 'https://stg-services.trimbleplatform.ninja/extendedprojects/project',
  favoriteURI: 'https://stg-services.trimbleplatform.ninja/inventories/favorite',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  ipServiceURI: 'https://api.ipify.org?format=json',
  itemManagerFolderURI: 'https://stg-services.trimbleplatform.ninja/inventories/folder',
  itemManagerPartURI: 'https://stg-services.trimbleplatform.ninja/inventories/part',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  lmpURI: 'https://lmp-stg.mepdevelopment.com',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  myTrimbleURI: 'https://sit.my.trimblecloud.com',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  scalesURI: 'https://stg-services.trimbleplatform.ninja/drawings/scales',
  toolsURI: '',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  trimbleEcom:
    'https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja',
  viewsURI: 'https://stg-services.trimbleplatform.ninja/drawings/view',
  workbenchRegionsIndustries: <RegionIndustries[]>[
    { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
  ],

  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',

  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'suppliertoaddress_stg@mailinator.com',
  requestSupplierToName: 'Supplier To Name',
};
