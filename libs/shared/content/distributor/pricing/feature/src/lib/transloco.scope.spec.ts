import { scopeLoader } from './transloco.scope';
import { SharedContentDistributorPricingFeatureModule } from './shared-content-distributor-pricing-feature.module';

describe('Distributor pricing transloco scope', () => {
  beforeEach(() => {
    SharedContentDistributorPricingFeatureModule.overrideTranslations({});
  });

  describe('Language translations', () => {
    it('should load translations for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result.priceSettingsPage.priceSettings).toEqual('Pricing Settings');
    });

    it('should load translations for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result.priceSettingsPage.priceSettings).toEqual('Pricing Settings');
    });

    it('should load translations for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result.priceSettingsPage.priceSettings).toEqual('Einstellungen zur Preisgestaltung');
    });

    it('should load translations for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result.priceSettingsPage.priceSettings).toEqual('Paramètres de tarification');
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedContentDistributorPricingFeatureModule.overrideTranslations({
        'en-US': {
          priceSettings: 'pS',
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.priceSettings).toEqual('pS');
    });

    it('should not override value when UK translation called', async () => {
      SharedContentDistributorPricingFeatureModule.overrideTranslations({
        'en-US': {
          priceSettings: 'pS',
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.priceSettings).not.toEqual('pS');
    });
  });
});
