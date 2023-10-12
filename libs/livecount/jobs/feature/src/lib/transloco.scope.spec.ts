import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  ['en-US', 'en-GB'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations.default).toBeDefined();
    });
  });
});
