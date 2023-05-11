import { featureScopeFactory, featureScopeLoader, featureScopeName, featureTranslationImporter } from './transloco.scope';

describe('featureScopeFactory', () => {
  it('should provide the feature scope name and loader', () => {
    const scopeProvider = featureScopeFactory();
    
    expect(scopeProvider.scope).toEqual(featureScopeName);
    expect(scopeProvider.loader).toEqual(featureScopeLoader);
  });
});

describe('Translation Loader', async () => {
  ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations.default).toBeDefined();
    });
  });
});