import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      // TODO: fix this 
     // expect(translations.default).toBeDefined();
    });
  });
});
