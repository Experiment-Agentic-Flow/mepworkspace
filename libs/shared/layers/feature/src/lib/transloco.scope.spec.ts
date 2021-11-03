import { SharedLayersFeatureModule } from './shared-layers-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared layers feature transloco scope', () => {
  beforeEach(() => {
    SharedLayersFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {

    const layerSection = ["layer", "manageLayer", "selectLayer", "noItemsFound"];
    const manageLayer = ["name", "defaultStyle", "createLayer", "defaultLayer"];
    const createLayer = ["name", "enterName", "nameRequired", "duplicateName", "defaultStyle", "selectStyle", "create", "cancel"];

    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.layerSection)).toEqual(layerSection);
      expect(Object.keys(result.manageLayer)).toEqual(manageLayer);
      expect(Object.keys(result.createLayer)).toEqual(createLayer);
    })
    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.layerSection)).toEqual(layerSection);
      expect(Object.keys(result.manageLayer)).toEqual(manageLayer);
      expect(Object.keys(result.createLayer)).toEqual(createLayer);
    })
    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.layerSection)).toEqual(layerSection);
      expect(Object.keys(result.manageLayer)).toEqual(manageLayer);
      expect(Object.keys(result.createLayer)).toEqual(createLayer);
    })
    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.layerSection)).toEqual(layerSection);
      expect(Object.keys(result.manageLayer)).toEqual(manageLayer);
      expect(Object.keys(result.createLayer)).toEqual(createLayer);
    })
  })

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedLayersFeatureModule.overrideTranslations({
        'en-US': {
          layerSection: {
            layer: 'Layer'
          }
        }
      });

      const result = await scopeLoader['en-US']();
      expect(result.layerSection.layer).toEqual('Layer');
    });

    it('should not override value when UK translation called', async () => {
      SharedLayersFeatureModule.overrideTranslations({
        'en-US': {
          layerSection: {
            layer: 'No Layer'
          }
        }
      });
      const result = await scopeLoader['en-GB']();
      expect(result.layerSection.layer).not.toEqual('No Layer');
    });
  })
});
