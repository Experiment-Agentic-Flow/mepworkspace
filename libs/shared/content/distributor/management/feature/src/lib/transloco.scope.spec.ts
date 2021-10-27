import { SharedContentDistributorManagementFeatureModule } from './shared-content-distributor-management-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Distributor management transloco scope', () => {
  beforeEach(() => {
    SharedContentDistributorManagementFeatureModule.overrideTranslations({});
  });

  describe('Language translations', () => {
    it('should load translations for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'My Distributors',
        })
      );
    });

    it('should load translations for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'My Distributors',
        })
      );
    });

    it('should load translations for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'Meine Lieferanten',
        })
      );
    });

    it('should load translations for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'Mes distributeurs',
        })
      );
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedContentDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.distributorsGrid.status).toEqual('sts');
    });

    it('should not override value when UK translation called', async () => {
      SharedContentDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.distributorsGrid.status).not.toEqual('sts');
    });
  });
});
