import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  const languages = ['de', 'en-GB', 'en-US', 'fr'];
  for (const lang of languages) {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      const loadedTranslations = translations.default ?? translations;
      expect(loadedTranslations).toBeDefined();
      expect(typeof loadedTranslations).toBe('object');
      expect(Object.keys(loadedTranslations).length).toBeGreaterThan(0);
    });
  }
});
