import { SharedScalesFeatureModule } from './shared-scales-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedScalesFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const scalesKeys = ['scales', 'name', 'screenLength', 'drawingLength', 'search'];
    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.scalesList)).toEqual(scalesKeys);
    });

    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.scalesList)).toEqual(scalesKeys);
    });

    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.scalesList)).toEqual(scalesKeys);
    });

    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.scalesList)).toEqual(scalesKeys);
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedScalesFeatureModule.overrideTranslations({
        'en-US': {
          scalesList: {
            scales: 'Scales',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.scalesList.scales).toEqual('Scales');
    });

    it('should not override value when UK translation called', async () => {
      SharedScalesFeatureModule.overrideTranslations({
        'en-US': {
          scalesList: {
            scales: 'no Scales',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.scalesList.scales).not.toEqual('no Scales');
    });
  });
});
