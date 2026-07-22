import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  ['de', 'en-GB', 'en-US', 'fr', 'nl'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, () => {
      const translations = featureTranslationImporter(lang, 'i18n');
      expect(translations).toBeDefined();
    });
  });
});
