import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  const languages = ['en-GB', 'en-US', 'fr', 'nl'];
  for (const lang of languages) {
    it(`should resolve the feature translation for language ${lang}`, () => {
      const translations = featureTranslationImporter(lang, 'i18n');
      expect(translations).toBeDefined();
    });
  }
});
