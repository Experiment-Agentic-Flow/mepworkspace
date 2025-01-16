import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  const languages = ['de', 'en-GB', 'en-US', 'fr'];
  for (const lang of languages) {
    it(`should resolve the feature translation for language ${lang}`, () => {
      featureTranslationImporter(lang, 'i18n').then((translations) => {
        expect(translations.default).toBeDefined();
      });
    });
  }
});
