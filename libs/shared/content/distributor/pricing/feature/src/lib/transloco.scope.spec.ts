import { scopeLoader } from './transloco.scope';
import { SharedContentDistributorPricingFeatureModule } from './shared-content-distributor-pricing-feature.module';

describe('Distributor pricing transloco scope', () => {
  beforeEach(() => {
    SharedContentDistributorPricingFeatureModule.overrideTranslations({});
  });

  describe('Language translations', () => {
    it('should load translations for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(
        jasmine.objectContaining({
          priceSettings: { priceSettings: 'Pricing Settings' },
        })
      );
    });

    it('should load translations for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          priceSettings: { priceSettings: 'Pricing Settings' },
        })
      );
    });

    it('should load translations for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          priceSettings: { priceSettings: 'Einstellungen zur Preisgestaltung' },
        })
      );
    });

    it('should load translations for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          priceSettings: { priceSettings: 'Paramètres de tarification' },
        })
      );
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedContentDistributorPricingFeatureModule.overrideTranslations({
        'en-US': {
          priceSettings: {
            priceSettings: 'pS',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.priceSettings.priceSettings).toEqual('pS');
    });

    it('should not override value when UK translation called', async () => {
      SharedContentDistributorPricingFeatureModule.overrideTranslations({
        'en-US': {
          priceSettings: {
            priceSettings: 'pS',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.priceSettings.priceSettings).not.toEqual('pS');
    });
  });
});
