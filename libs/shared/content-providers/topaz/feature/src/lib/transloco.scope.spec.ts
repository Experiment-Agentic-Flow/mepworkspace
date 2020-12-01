import { SharedContentProvidersTopazFeatureModule } from './shared-content-providers-topaz-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Luckins Content Provider transloco scope', () => {
  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({});

      scopeLoader['en-US']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "catalogueNumber": "Catalog Number",
          "description": "Item Description",
          "size": "Size",
          "itemType": "Item Type",
          "manufacturer": "Manufacturer",
          "priceLaborUnit": "Price / Labor Unit",
          "price": "Price",
          "laborHours": "Labor (Hours)"
        }));
        done();
      });
    })

    it('Should check translation strings for UK', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({});

      scopeLoader['en-GB']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "catalogueNumber": "Catalogue Number",
          "description": "Item Description",
          "size": "Size",
          "itemType": "Item Type",
          "manufacturer": "Manufacturer",
          "priceLaborUnit": "Price / Labour Unit",
          "price": "Price",
          "laborHours": "Labour (Hours)"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss German', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({});

      scopeLoader['de']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "catalogueNumber": "Katalognummer",
          "description": "Bezeichnung",
          "size": "Abmessung",
          "itemType": "Elementtyp",
          "manufacturer": "Hersteller",
          "priceLaborUnit": "Preis / Arbeit pro",
          "price": "Preis",
          "laborHours": "Arbeit (Std)"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss French', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({});

      scopeLoader['fr']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Trade Service",
          "catalogueNumber": "Référence catalogue",
          "description": "Description",
          "size": "Taille",
          "itemType": "Type d'article",
          "manufacturer": "Fabricant",
          "priceLaborUnit": "Prix / Main d'œuvre par",
          "price": "Prix",
          "laborHours": "Main d'oeuvre (Heures)"
        }));
        done();
      });
    })
  })

  describe('Translation Override', () => {
    it('Should override value for US translation', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({
        'en-US': {
          catalogueNumber: "Catelogue Number Spec"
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
        expect(result.catalogueNumber).toEqual('Catelogue Number Spec');
        done();
      });
    });

    it('Should not override value for UK translation', done => {
      SharedContentProvidersTopazFeatureModule.overrideInLibTranslation({
        'en-US': {
          catalogueNumber: "Catelogue Number Spec"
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
        expect(result.catalogueNumber).not.toEqual('Catelogue Number Spec');
        done();
      });
    });
  });
});
