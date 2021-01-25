import { scopeLoader, scopeName } from './transloco.scope';
import { using } from 'jasmine-test-cases';
import { SharedContentProvidersAssembliesFeatureModule } from './shared-content-providers-assemblies-feature.module';

describe('Assemblies Content Provider transloco scope', () => {
  beforeEach(() => {
    SharedContentProvidersAssembliesFeatureModule.overrideTranslations({});
  })

  it('Should check translation strings for US', async () => {
    const result = await scopeLoader['en-US']();
    expect(result).toEqual(jasmine.objectContaining({
      "providerName": "Assemblies"
    }));
  })

  it('Should check translation strings for UK', async () => {
    const result = await scopeLoader['en-GB']();
    expect(result).toEqual(jasmine.objectContaining({
      "providerName": "Assemblies"
    }));
  })

  it('Should check translation strings for Swiss German', async () => {
    const result = await scopeLoader['de']();
    expect(result).toEqual(jasmine.objectContaining({
      "providerName": "Baugruppen"
    }));
  })

  it('Should check translation strings for Swiss French', async () => {
    const result = await scopeLoader['fr']();
    expect(result).toEqual(jasmine.objectContaining({
      "providerName": "Assemblages"
    }));
  })


  describe('Translation Override', () => {
    using
      .cases(scopeName)
      .it('Should override value for US translation', async (scopeName: string) => {
        SharedContentProvidersAssembliesFeatureModule.overrideTranslations({
          'en-US': {
            providerName: "Assemblies Spec"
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

        const result = await scopeLoader['en-US']();
        expect(result.providerName).toEqual('Assemblies Spec');
      });

    using
      .cases(scopeName)
      .it('Should not override value for UK translation', async (scopeName: string) => {
        SharedContentProvidersAssembliesFeatureModule.overrideTranslations({
          'en-US': {
            providerName: "Assemblies Spec"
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

        const result = await scopeLoader['en-GB']();
        expect(result.providerName).not.toEqual('Catelogue Number Spec');
      });
  });
});
