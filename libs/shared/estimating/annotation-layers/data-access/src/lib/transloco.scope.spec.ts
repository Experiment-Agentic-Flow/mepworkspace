import { SharedLayersDataAccessModule } from './shared-layers-data-access.module';
import { scopeLoader } from './transloco.scope';

describe('Shared layers feature transloco scope', () => {
  beforeEach(() => {
    SharedLayersDataAccessModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const translationKeys = ['loadLayersFailed', 'default'];

    ['en-US', 'en-GB', 'de', 'fr'].forEach((value) =>
      it(`should check translation strings for (${value})`, async () => {
        const result = await scopeLoader[value]();
        console.log(Object.keys(result));
        expect(Object.keys(result)).toEqual(translationKeys);
      })
    );
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedLayersDataAccessModule.overrideTranslations({
        'en-US': {
          loadLayersFailed: 'Loading layers failed',
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.loadLayersFailed).toEqual('Loading layers failed');
    });

    it('should not override value when UK translation called', async () => {
      SharedLayersDataAccessModule.overrideTranslations({
        'en-US': {
          loadLayersFailed: 'Loading layers failed US',
        },
        'en-GB': {
          loadLayersFailed: 'Loading layers failed GB',
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.loadLayersFailed).toEqual('Loading layers failed GB');
      expect(result.loadLayersFailed).not.toEqual('Loading layers failed US');
    });
  });
});
