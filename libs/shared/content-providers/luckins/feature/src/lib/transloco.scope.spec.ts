import { SharedContentProvidersLuckinsFeatureModule } from './shared-content-providers-luckins-feature.module';
import { scopeLoader, scopeNameSwiss, scopeNameUK } from './transloco.scope';
import { using } from 'jasmine-test-cases';

describe('Luckins Content Provider transloco scope', () => {
  beforeEach(() => {
    SharedContentProvidersLuckinsFeatureModule.overrideTranslations({});
  })

  describe('Each Language Translation strings for Luckins Provider', () => {
    it('Should check translation strings for US', async () => {
      const loader = scopeLoader(scopeNameUK);
      const result = await loader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "Luckins",
        "catalogueNumber": "Catalog Number",
        "description": "Item Description",
        "size": "Size",
        "material": "Material",
        "price": "Price (£)",
        "pricePer": "Price / Labor Unit"
      }));
    })

    it('Should check translation strings for UK', async () => {
      const loader = scopeLoader(scopeNameUK);
      const result = await loader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "Luckins",
        "catalogueNumber": "Catalogue Number",
        "description": "Item Description",
        "size": "Size",
        "material": "Material",
        "price": "Price (£)",
        "pricePer": "Price / Labour Unit"
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const loader = scopeLoader(scopeNameUK);
      const result = await loader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "Luckins",
        "catalogueNumber": "Katalognummer",
        "description": "Artikel Bezeichnung",
        "size": "Abmessung",
        "material": "Material",
        "price": "Preis (£)",
        "pricePer": "Preis / Arbeitseinheit"
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const loader = scopeLoader(scopeNameUK);
      const result = await loader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "Luckins",
        "catalogueNumber": "Référence Catalogue",
        "description": "Description de l'article",
        "size": "Dimension",
        "material": "Matériel",
        "price": "Prix (£)",
        "pricePer": "Unité Main d'œuvre / Prix"
      }));
    })
  })

  describe('Each Language Translation strings for Luckins Igh Provider', () => {
    it('Should check translation strings for US', async () => {
      const loader = scopeLoader(scopeNameSwiss);
      const result = await loader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "IGH",
        "catalogueNumber": "Catalogue Number",
        "description": "Item Description",
        "material": "Material",
        "manufacturer": "Manufacturer",
        "price": "Price (CHF)",
        "pricePer": "Price / Labor Unit"
      }));
    })

    it('Should check translation strings for UK', async () => {
      const loader = scopeLoader(scopeNameSwiss);
      const result = await loader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "IGH",
        "catalogueNumber": "Catalogue Number",
        "description": "Item Description",
        "material": "Material",
        "manufacturer": "Manufacturer",
        "price": "Price (CHF)",
        "pricePer": "Price / Labour Unit"
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const loader = scopeLoader(scopeNameSwiss);
      const result = await loader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "IGH",
        "catalogueNumber": "Katalognummer",
        "description": "Artikel Bezeichnung",
        "material": "Material",
        "manufacturer": "Hersteller",
        "price": "Preis (CHF)",
        "pricePer": "Preis / Arbeitseinheit"
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const loader = scopeLoader(scopeNameSwiss);
      const result = await loader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "providerName": "IGH",
        "catalogueNumber": "Référence Catalogue",
        "description": "Description de l'article",
        "material": "Matériel",
        "manufacturer": "Fabricant",
        "price": "Prix (CHF)",
        "pricePer": "Unité Main d'œuvre / Prix"
      }));
    })
  })

  describe('Translation Override', () => {
    using
      .cases(scopeNameUK, scopeNameSwiss)
      .it('Should override value for US translation', async (scopeName: string) => {
        SharedContentProvidersLuckinsFeatureModule.overrideTranslations({
          'en-US': {
            catalogueNumber: "Catelogue Number Spec"
          }
        });

        const loader = scopeLoader(scopeName);
        expect(loader).toEqual(
          jasmine.objectContaining({
            'en-US': jasmine.anything(),
            'en-GB': jasmine.anything(),
            de: jasmine.anything(),
            fr: jasmine.anything()
          })
        );

        const result = await loader['en-US']();
        expect(result.catalogueNumber).toEqual('Catelogue Number Spec');
      });

    using
      .cases(scopeNameUK, scopeNameSwiss)
      .it('Should not override value for UK translation', async (scopeName: string) => {
        SharedContentProvidersLuckinsFeatureModule.overrideTranslations({
          'en-US': {
            catalogueNumber: "Catelogue Number Spec"
          }
        });

        const loader = scopeLoader(scopeName);
        expect(loader).toEqual(
          jasmine.objectContaining({
            'en-US': jasmine.anything(),
            'en-GB': jasmine.anything(),
            de: jasmine.anything(),
            fr: jasmine.anything()
          })
        );

        const result = await loader['en-GB']();
        expect(result.catalogueNumber).not.toEqual('Catelogue Number Spec');
      });
  });
});
