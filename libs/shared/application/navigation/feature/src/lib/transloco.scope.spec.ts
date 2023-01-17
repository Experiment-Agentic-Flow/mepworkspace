import { SharedApplicationNavigationFeatureModule } from './shared-application-navigation-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Application navigation transloco scope', () => {
  beforeEach(() => {
    SharedApplicationNavigationFeatureModule.overrideTranslations({});
  });

  describe('Language translations', () => {
    it('should load translations for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result.breadcrumb.estimates).toEqual('Estimates');
    });

    it('should load translations for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result.breadcrumb.estimates).toEqual('Estimates');
    });

    it('should load translations for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result.breadcrumb.estimates).toEqual('Offerten');
    });

    it('should load translations for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result.breadcrumb.estimates).toEqual('Offres');
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedApplicationNavigationFeatureModule.overrideTranslations({
        'en-US': {
          breadcrumb: {
            estimates: 'EstimatesEstimates',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.breadcrumb.estimates).toEqual('EstimatesEstimates');
    });

    it('should not override value when UK translation called', async () => {
      SharedApplicationNavigationFeatureModule.overrideTranslations({
        'en-US': {
          breadcrumb: {
            estimates: 'EstimatesEstimates',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.breadcrumb.estimates).not.toEqual('pS');
    });
  });
});
