import { loader } from "./transloco.scope";

describe('Translation Loader', () => {
    ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
      it(`should resolve the feature translation for language ${lang}`, async () => {
       loader(lang, 'i18n').then((translations: { default: any; }) => {
        expect(translations.default).toBeDefined();
      })});
    });
  });