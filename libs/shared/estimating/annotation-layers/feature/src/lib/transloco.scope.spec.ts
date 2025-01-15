import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      featureTranslationImporter(lang, 'i18n').then((translations) => {
        expect(translations.default).toBeDefined();
      });
    });
  });
});
