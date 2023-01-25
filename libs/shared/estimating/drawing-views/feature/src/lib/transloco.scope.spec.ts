import { featureTranslationImporter } from './transloco.scope';

//TODO: HON-19478
xdescribe('Translation Loader', () => {
  ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
    //TODO: HON-19478
    xit(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      expect(translations.default).toBeDefined();
    });
  });
});
