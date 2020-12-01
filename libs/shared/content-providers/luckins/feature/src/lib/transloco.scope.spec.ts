import { SharedContentProvidersLuckinsFeatureModule } from './shared-content-providers-luckins-feature.module';
import { scopeLoader, scopeNameSwiss, scopeNameUK } from './transloco.scope';
import { using } from 'jasmine-test-cases';

describe('Luckins Content Provider transloco scope', () => {
  describe('Each Language Translation strings for Luckins Provider', () => {
    it('Should check translation strings for US', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameUK);
      loader['en-US']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Luckins",
          "catalogueNumber": "Catalog Number",
          "description": "Description",
          "size": "Size",
          "finish": "Finish",
          "price": "Price (£)",
          "pricePer": "Price / Labor Unit"
        }));
        done();
      });
    })

    it('Should check translation strings for UK', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameUK);
      loader['en-GB']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Luckins",
          "catalogueNumber": "Catalogue Number",
          "description": "Description",
          "size": "Size",
          "finish": "Finish",
          "price": "Price (£)",
          "pricePer": "Price / Labour Unit"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss German', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameUK);
      loader['de']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Luckins",
          "catalogueNumber": "Katalognummer",
          "description": "Bezeichnung",
          "size": "Abmessung",
          "finish": "Ausführung",
          "price": "Preis (£)",
          "pricePer": "Preis / Arbeitseinheit"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss French', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameUK);
      loader['fr']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "Luckins",
          "catalogueNumber": "Référence Catalogue",
          "description": "Description",
          "size": "Dimension",
          "finish": "Finition",
          "price": "Prix (£)",
          "pricePer": "Unité Main d'œuvre / Prix"
        }));
        done();
      });
    })
  })

  describe('Each Language Translation strings for Luckins Igh Provider', () => {
    it('Should check translation strings for US', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameSwiss);
      loader['en-US']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "IGH",
          "catalogueNumber": "Catalogue Number",
          "description": "Description",
          "finish": "Finish",
          "manufacturer": "Manufacturer",
          "price": "Price (CHF)",
          "pricePer": "Price / Labor Unit"
        }));
        done();
      });
    })

    it('Should check translation strings for UK', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameSwiss);
      loader['en-GB']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "IGH",
          "catalogueNumber": "Catalogue Number",
          "description": "Description",
          "finish": "Finish",
          "manufacturer": "Manufacturer",
          "price": "Price (CHF)",
          "pricePer": "Price / Labour Unit"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss German', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameSwiss);
      loader['de']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "IGH",
          "catalogueNumber": "Katalognummer",
          "description": "Bezeichnung",
          "finish": "Ausführung",
          "manufacturer": "Hersteller",
          "price": "Preis (CHF)",
          "pricePer": "Preis / Arbeitseinheit"
        }));
        done();
      });
    })

    it('Should check translation strings for Swiss French', done => {
      SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({});

      const loader = scopeLoader(scopeNameSwiss);
      loader['fr']().then(result => {
        expect(result).toEqual(jasmine.objectContaining({
          "providerName": "IGH",
          "catalogueNumber": "Référence Catalogue",
          "description": "Description",
          "finish": "Finition",
          "manufacturer": "Fabricant",
          "price": "Prix (CHF)",
          "pricePer": "Unité Main d'œuvre / Prix"
        }));
        done();
      });
    })
  })

  describe('Translation Override', () => {
    using
      .cases(scopeNameUK, scopeNameSwiss)
      .it('Should override value for US translation', (scopeName: string, done) => {
        SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({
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
        loader['en-US']().then(result => {
          expect(result.catalogueNumber).toEqual('Catelogue Number Spec');
          done();
        });
      });

    using
      .cases(scopeNameUK, scopeNameSwiss)
      .it('Should not override value for UK translation', (scopeName: string, done) => {
        SharedContentProvidersLuckinsFeatureModule.overrideInLibTranslation({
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
        loader['en-GB']().then(result => {
          expect(result.catalogueNumber).not.toEqual('Catelogue Number Spec');
          done();
        });
      });
  });
});
