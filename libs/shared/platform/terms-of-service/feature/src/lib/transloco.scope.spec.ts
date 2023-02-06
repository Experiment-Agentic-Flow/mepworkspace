import { SharedTermsOfServiceFeatureModule } from './shared-terms-of-service-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared Terms Of Service Feature Module transloco scope', () => {
  beforeEach(() => {
    SharedTermsOfServiceFeatureModule.overrideTranslations({});
  });

  //TODO: HON-19478
  xdescribe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(
        jasmine.objectContaining({
          decline: 'Decline',
          accept: 'Accept',
          termsTitle: 'Terms of Service',
          termsSubtitle: 'You must agree to the terms of service to use this product.',
        })
      );
    });

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          decline: 'Decline',
          accept: 'Accept',
          termsTitle: 'Terms of Service',
          termsSubtitle: 'You must agree to the terms of service to use this product.',
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          decline: 'Ablehnen',
          accept: 'Annehmen',
          termsTitle: 'Nutzungsbedingungen',
          termsSubtitle: 'Wenn Sie diese Produkt nutzen wollen, müssen Sie den Nutzungsbedingungen zustimmen.',
        })
      );
    });
    it('Should check translation strings for French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          decline: 'Refuser',
          accept: 'Accepter',
          termsTitle: "Conditions d'utilisation",
          termsSubtitle: "Vous devez accepter les conditions d'utilisation pour utiliser ce produit.",
        })
      );
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      SharedTermsOfServiceFeatureModule.overrideTranslations({
        'en-US': {
          accept: 'Accept-US',
        },
      });

      const result = await scopeLoader['en-US']();

      expect(result.accept).toEqual('Accept-US');
    });

    it('Should not override value when UK translation called', async () => {
      SharedTermsOfServiceFeatureModule.overrideTranslations({
        'en-US': {
          accept: 'Accept-en-US',
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.accept).not.toEqual('Accept-US');
    });
  });
});
