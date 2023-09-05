import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', async () => {
  const langs = ['de', 'en-GB', 'en-US', 'fr'];

  for (var lang of langs) {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations.default).toBeDefined();
    }, 30000);
  }
});
