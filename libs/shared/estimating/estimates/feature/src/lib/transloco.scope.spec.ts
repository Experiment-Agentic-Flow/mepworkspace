//TODO: HON-19478
import { featureTranslationImporter } from './transloco.scope';

describe('Translation Loader', () => {
  const languages = ['de', 'en-GB', 'en-US', 'fr'];
  for (const lang of languages) {
    it(`should resolve the feature translation for language ${lang}`, () => {
      const translations = featureTranslationImporter(lang, 'i18n');
      expect(translations).toBeDefined();
    });
  }
});
