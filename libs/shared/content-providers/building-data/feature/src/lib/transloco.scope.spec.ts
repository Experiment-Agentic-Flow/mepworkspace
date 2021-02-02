import { SharedContentProvidersBuildingDataFeatureModule } from './shared-content-providers-building-data-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Building Data Content Provider transloco scope', () => {
  beforeEach(() => {
    SharedContentProvidersBuildingDataFeatureModule.overrideTranslations({});
  })

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "catalogueNumber": "Catalog Number",
        "providerName": "Trade Service",
        "itemDescription": "Item Description",
        "material": "Material",
        "installMethod": "Install Method",
        "productLine": "Product Line",
        "itemType": "Item Type",
        "manufacturer": "Manufacturer"
      }));
    })

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "catalogueNumber": "Catalogue Number",
        "providerName": "Trade Service",
        "itemDescription": "Item Description",
        "material": "Material",
        "installMethod": "Install Method",
        "productLine": "Product Line",
        "itemType": "Item Type",
        "manufacturer": "Manufacturer"
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "catalogueNumber": "Katalognummer",
        "providerName": "Trade Service",
        "itemDescription": "Artikel Bezeichnung",
        "material": "Material",
        "installMethod": "Installationstyp",
        "productLine": "Produktlinie",
        "itemType": "Elementtyp",
        "manufacturer": "Hersteller"
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "catalogueNumber": "Référence catalogue",
        "providerName": "Trade Service",
        "itemDescription": "Description de l'article",
        "material": "Matériel",
        "installMethod": "Type d'installation",
        "productLine": "Gamme de produits",
        "itemType": "Type d'article",
        "manufacturer": "Fabricant"
      }));
    })
  })

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      SharedContentProvidersBuildingDataFeatureModule.overrideTranslations({
        'en-US': {
          itemDescription: "Item Description Spec"
        }
      });

      expect(scopeLoader).toEqual(
        jasmine.objectContaining({
          'en-US': jasmine.anything(),
          'en-GB': jasmine.anything(),
          de: jasmine.anything(),
          fr: jasmine.anything()
        })
      );

      const result = await scopeLoader['en-US']()
      expect(result.itemDescription).toEqual('Item Description Spec');
    });

    it('Should not override value when UK translation called', async () => {
      SharedContentProvidersBuildingDataFeatureModule.overrideTranslations({
        'en-US': {
          itemDescription: "Item Description Spec"
        }
      });

      expect(scopeLoader).toEqual(
        jasmine.objectContaining({
          'en-US': jasmine.anything(),
          'en-GB': jasmine.anything(),
          de: jasmine.anything(),
          fr: jasmine.anything()
        })
      );

      const result = await scopeLoader['en-GB']()
      expect(result.itemDescription).not.toEqual('Item Description Spec');
    });
  });
});
