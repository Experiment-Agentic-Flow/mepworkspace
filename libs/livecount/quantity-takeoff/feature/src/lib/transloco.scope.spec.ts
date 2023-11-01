import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  ['en-GB', 'en-US'].forEach((lang) => {
    //TODO: HON-22983
    xit(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations.default).toBeDefined();
    });
  });
});
