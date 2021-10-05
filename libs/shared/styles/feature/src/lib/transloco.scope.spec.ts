import { SharedStylesFeatureModule } from './shared-styles-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedStylesFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {

    const styleKeys = ["name", "pointStyle", "pointSize", "strokeWidth", "lineColor", "linePattern", "highlighterColor", "highlighterWidth", "search"];
    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.stylesList)).toEqual(styleKeys);
    })

    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.stylesList)).toEqual(styleKeys);
    })

    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.stylesList)).toEqual(styleKeys);
    })

    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.stylesList)).toEqual(styleKeys);
    })

  })

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedStylesFeatureModule.overrideTranslations({
        'en-US': {
          stylesList: {
            pointStyle: 'Point Style'
          }
        }
      });
      const result = await scopeLoader['en-US']();
      expect(result.stylesList.pointStyle).toEqual('Point Style');
    });

    it('should not override value when UK translation called', async () => {
      SharedStylesFeatureModule.overrideTranslations({
        'en-US': {
          stylesList: {
            pointStyle: 'No Point Style'
          }
        }
      });
      const result = await scopeLoader['en-GB']();
      expect(result.stylesList.pointStyle).not.toEqual('not Point Style');
    });
  })
});
