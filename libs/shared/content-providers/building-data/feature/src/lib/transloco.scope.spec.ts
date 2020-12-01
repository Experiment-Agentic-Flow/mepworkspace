import { SharedContentProvidersBuildingDataFeatureModule } from './shared-content-providers-building-data-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Building Data Content Provider transloco scope', () => {
  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({});

      scopeLoader['en-US']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "itemDescription": "Description",
          "material": "Material",
          "installMethod": "Install Method",
          "productLine": "Product Line",
          "itemType": "Item Type",
          "manufacturer": "Manufacturer"
        }));
        done();
      });
    })

    it('Should check translation strings for UK', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({});

      scopeLoader['en-GB']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "itemDescription": "Item Description",
          "material": "Material",
          "installMethod": "Install Method",
          "productLine": "Product Line",
          "itemType": "Item Type",
          "manufacturer": "Manufacturer"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss German', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({});

      scopeLoader['de']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "itemDescription": "Bezeichnung",
          "material": "Material",
          "installMethod": "Installationstyp",
          "productLine": "Produktlinie",
          "itemType": "Elementtyp",
          "manufacturer": "Hersteller"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss French', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({});

      scopeLoader['fr']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "itemDescription": "Description",
          "material": "Matériel",
          "installMethod": "Type d'installation",
          "productLine": "Gamme de produits",
          "itemType": "Type d'article",
          "manufacturer": "Fabricant"
        }));
        done();
      });
    })
  })

  describe('Translation Override', () => {
    it('Should override value when US translation called', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({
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

      scopeLoader['en-US']().then(result => {
        expect(result.itemDescription).toEqual('Item Description Spec');
        done();
      });
    });

    it('Should not override value when UK translation called', done => {
      SharedContentProvidersBuildingDataFeatureModule.overrideInLibTranslation({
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

      scopeLoader['en-GB']().then(result => {
        expect(result.itemDescription).not.toEqual('Item Description Spec');
        done();
      });
    });
  });
});
