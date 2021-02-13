import { environment } from './environment';
import { environment as stg } from './environment.stg';
import { environment as prod } from './environment.prod';
import { environment as prodEu } from './environment.prod-eu';

describe('environment', () => {
  it('should get ampURI', () => {
    const expectedUri = 'https://ecom-stg.trimblepaas.com/account';
    expect(environment.ampURI).toEqual(expectedUri);
  });

  it('should get applicationSettingsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/applicationsettings';
    expect(environment.applicationSettingsURI).toEqual(expectedUri);
  });

  it('should get authenticationURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/authentications';
    expect(environment.authenticationURI).toEqual(expectedUri);
  });

  it('should get authenticationURIv2', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/authentications/v2';
    expect(environment.authenticationURIv2).toEqual(expectedUri);
  });

  it('should get closeoutURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/closeouts';
    expect(environment.closeoutURI).toEqual(expectedUri);
  });

  it('should get companySettingsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/companysettings';
    expect(environment.companySettingsURI).toEqual(expectedUri);
  });

  it('should get consumerURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimates/consumer';
    expect(environment.consumerURI).toEqual(expectedUri);
  });

  it('should get contactsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/contacts/contact';
    expect(environment.contactsURI).toEqual(expectedUri);
  });

  it('should get contractManagementAppURI', () => {
    const expectedUri = 'https://dev.mep-jasper.com';
    expect(environment.contractManagementAppURI).toEqual(expectedUri);
  });

  it('should get contractManagementURI', () => {
    const expectedUri = 'https://dev-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api';
    expect(environment.contractManagementURI).toEqual(expectedUri);
  });

  it('should get drawingConvertURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/conversions';
    expect(environment.drawingConvertURI).toEqual(expectedUri);
  });

  it('should get drawingScalesURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/canvasutilities';
    expect(environment.drawingScalesURI).toEqual(expectedUri);
  });

  it('should get drawingsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/drawings';
    expect(environment.drawingsURI).toEqual(expectedUri);
  });

  it('should get estimateLineItemURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimatelineitem/estimatelineitem';
    expect(environment.estimateLineItemURI).toEqual(expectedUri);
  });

  it('should get estimateLineItemSummaryURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimatelineitem/summary';
    expect(environment.estimateLineItemSummaryURI).toEqual(expectedUri);
  });

  it('should get estimateURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
    expect(environment.estimateURI).toEqual(expectedUri);
  });

  it('should get featureFlagURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/featureflags';
    expect(environment.featureFlagURI).toEqual(expectedUri);
  });

  it('should get ipServiceURI', () => {
    const expectedUri = 'https://api.ipify.org?format=json';
    expect(environment.ipServiceURI).toEqual(expectedUri);
  });

  it('should get itemManagerFolderURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/inventories/folder';
    expect(environment.itemManagerFolderURI).toEqual(expectedUri);
  });

  it('should get itemManagerPartURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/inventories/part';
    expect(environment.itemManagerPartURI).toEqual(expectedUri);
  });

  it('should get licenseURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/licenses';
    expect(environment.licenseURI).toEqual(expectedUri);
  });

  it('should get licenseURIv2', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/licenses/v2';
    expect(environment.licenseURIv2).toEqual(expectedUri);
  });

  it('should get loggerURI', () => {
    const expectedUri = '';
    expect(environment.loggerURI).toEqual(expectedUri);
  });

  it('should get logoutUrl', () => {
    const expectedUri =
      'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin';

    expect(environment.logoutUrl).toEqual(expectedUri);
  });

  it('should get luckinsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/luckinsservice';
    expect(environment.luckinsURI).toEqual(expectedUri);
  });

  it('should get luckinsURIv2', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/luckinsservice/v2';
    expect(environment.luckinsURIv2).toEqual(expectedUri);
  });

  it('should get mcaaWebLemURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/mcaaweblems';
    expect(environment.mcaaWebLemURI).toEqual(expectedUri);
  });

  it('should get organizeURI', () => {
    const expectedUri = 'https://org-api.connect.trimble.com/v1/';
    expect(environment.organizerURI).toEqual(expectedUri);
  });

  it('should get picklistURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimates/picklist';
    expect(environment.picklistURI).toEqual(expectedUri);
  });

  it('should get pricingUpdateURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/priceupdates';
    expect(environment.pricingUpdateURI).toEqual(expectedUri);
  });

  it('should get purchaseOrderURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/purchaseorderservice/purchaseorder';
    expect(environment.purchaseOrderURI).toEqual(expectedUri);
  });

  it('should get scheduleItemsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimates/scheduleitem';
    expect(environment.scheduleItemsURI).toEqual(expectedUri);
  });

  it('should get sitesURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/sites/site';
    expect(environment.sitesURI).toEqual(expectedUri);
  });

  it('should get summaryV2_URI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary';
    expect(environment.summaryV2_URI).toEqual(expectedUri);
  });

  it('should get systemURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/estimates/system';
    expect(environment.systemURI).toEqual(expectedUri);
  });

  it('should get takeoffV2_URI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/takeoffs/V2';
    expect(environment.takeoffV2_URI).toEqual(expectedUri);
  });

  it('should get termsURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/termsofservices';
    expect(environment.termsURI).toEqual(expectedUri);
  });

  it('should get toolsURI', () => {
    const expectedUri = '';
    expect(environment.toolsURI).toEqual(expectedUri);
  });

  it('should get topazURI', () => {
    const expectedUri = 'https://topaz-dev.mepdevops.com/v2.0';
    expect(environment.topazURI).toEqual(expectedUri);
  });

  it('should get trimbleEcom', () => {
    const expectedUri =
      'https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja';
    expect(environment.trimbleEcom).toEqual(expectedUri);
  });

  it('should get organizerURI', () => {
    const expectedUri = 'https://org-api.connect.trimble.com/v1/';
    expect(environment.organizerURI).toEqual(expectedUri);
  })

  it('should get wbsReferenceDataURI', () => {
    const expectedUri = 'https://dev-services.trimbleplatform.ninja/wbsreferencedata';
    expect(environment.wbsReferenceDataURI).toEqual(expectedUri);
  })
});

[stg, prod, prodEu].forEach(env =>
  describe('check environments for undefined and null values', () => {
    {
      it(`should check if all properties are defined for ${env.type}`, () => {
        const values: Array<string> = Object.values(env).map(val => {
          return val;
        });
        values.forEach(value => {
          expect(value).not.toBeNull();
          expect(value).not.toBeUndefined();
        });
      });
    }
  })
);
