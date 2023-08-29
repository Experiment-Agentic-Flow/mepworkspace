import { LivecountMepGridViewsFeatureModule } from './livecount-mep-grid-views-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared layers feature transloco scope', () => {
  beforeEach(() => {
    LivecountMepGridViewsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const layerSection = ['layer', 'manageLayer', 'selectLayer', 'noItemsFound'];
    const manageLayer = ['name', 'defaultStyle', 'createLayer', 'defaultLayer', 'deleteLayer', 'editLayer'];
    const createLayer = [
      'name',
      'enterName',
      'nameRequired',
      'duplicateName',
      'defaultStyle',
      'selectStyle',
      'removeDefaultStyle',
      'create',
      'cancel',
      'save',
    ];

    ['en-US', 'en-GB', 'de', 'fr'].forEach((value) =>
      it(`should check translation strings for (${value})`, async () => {
        const result = await scopeLoader['de']();
        expect(Object.keys(result.layerSection)).toEqual(layerSection);
        expect(Object.keys(result.manageLayer)).toEqual(manageLayer);
        expect(Object.keys(result.createLayer)).toEqual(createLayer);
      })
    );
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          layerSection: {
            layer: 'Layer',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.layerSection.layer).toEqual('Layer');
    });

    it('should not override value when UK translation called', async () => {
      LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          layerSection: {
            layer: 'No Layer',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.layerSection.layer).not.toEqual('No Layer');
    });
  });
});
