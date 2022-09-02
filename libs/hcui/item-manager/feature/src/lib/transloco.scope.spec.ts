import { HcuiItemManagerFeatureModule } from './hcui-item-manager-feature.module';
import { scopeLoader } from './transloco.scope';

describe('ItemManager Feature transloco scope', () => {
  beforeEach(() => {
    HcuiItemManagerFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    describe('itemList', () => {
      it('Should check translation strings for US', async () => {
        const result = await scopeLoader['en-US']();
        expect(result.itemList).toEqual(
          jasmine.objectContaining({
            "description": "Item Description",
            "material": "Material"
          })
        );
      });

      it('Should check translation strings for UK', async () => {
        const result = await scopeLoader['en-GB']();
        expect(result.itemList).toEqual(
          jasmine.objectContaining({
            "description": "Item Description",
            "material": "Material"
          })
        );
      });

      it('Should check translation strings for Swiss German', async () => {
        const result = await scopeLoader['de']();
        expect(result.itemList).toEqual(
          jasmine.objectContaining({
            "description": "Artikelbeschreibung",
            "material": "Material"
          })
        );
      });

      it('Should check translation strings for Swiss French', async () => {
        const result = await scopeLoader['fr']();
        expect(result.itemList).toEqual(
          jasmine.objectContaining({
            "description": "Description de l'article",
            "material": "Matériel"
          })
        );
      });
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      HcuiItemManagerFeatureModule.overrideTranslations({
        'en-US': {
          itemList: {
            description: 'Item List Description',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.itemList.description).toEqual('Item List Description');
    });

    it('Should not override value when UK translation called', async () => {
      HcuiItemManagerFeatureModule.overrideTranslations({
        'en-US': {
          itemList: {
            description: 'Item List Description',
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.itemList.description).not.toEqual('Item List Description');
    });
  });
});
