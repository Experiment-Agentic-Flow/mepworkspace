import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  const languages = ['de', 'en-GB', 'en-US', 'fr', 'nl'];
  for (const lang of languages) {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations).toBeDefined();
    });
  }
});
