import { inlineTranslocoLoader, scopeLoader } from './inline-transloco.loader';

describe('Inline Transloco Loader', () => {
  const importer = (lang, root) => {
    return Promise.resolve(`${lang} ${root}`);
  };

  it('Should generate loader for four default languages', (done) => {
    const loader = inlineTranslocoLoader(importer);

    const languages = Object.keys(loader);
    expect(languages.length).toEqual(4);
    languages.forEach((lang) => {
      loader[lang]().then((result) => {
        expect(result).toEqual(`${lang} i18n`);
        done();
      });
    });
  });

  it('Should generate loader for requested languages', (done) => {
    const languages = ['nl-SX', 'en-US'];
    const loader = inlineTranslocoLoader(importer, languages);

    languages.forEach((lang) => {
      loader[lang]().then((result) => {
        expect(result).toEqual(`${lang} i18n`);
        done();
      });
    });
  });

  it('Should generate loader with specified root path for requested languages', (done) => {
    const root = 'asset/i18n';
    const languages = ['nl-SX', 'en-US'];
    const loader = inlineTranslocoLoader(importer, languages, root);

    languages.forEach((lang) => {
      loader[lang]().then((result) => {
        expect(result).toEqual(`${lang} ${root}`);
        done();
      });
    });
  });

  ['de', 'en-GB', 'en-US', 'fr'].forEach((lang) => {
    describe('scope loader', () => {
      it(`Should return a copy of the features ${lang} translations`, async () => {
        const featureTranslations = {
          ['de']: {
            key: 'DE-value',
          },
        };
        const mockFeatureTranslationsLoader = (lang, root) => {
          return Promise.resolve(featureTranslations[lang]);
        };

        const loadedTranslations = await scopeLoader(mockFeatureTranslationsLoader);
        const loadedDeTranslations = await loadedTranslations['de']();

        expect(loadedDeTranslations).not.toBe(featureTranslations['de']);
        expect(loadedDeTranslations).toEqual(featureTranslations['de']);
      });

      it(`Should return any overrides of the features ${lang} translations`, async () => {
        const featureTranslations = {
          default: {},
          [lang]: {
            default: {},
            keyA: 'value-a',
            keyB: 'value-b',
          },
        };
        const featureTranslationOverrides = {
          [lang]: {
            keyA: 'value-a-override',
          },
        };
        const mockFeatureTranslationsLoader = (lang, root) => {
          return Promise.resolve(featureTranslations[lang]);
        };

        const loadedTranslations = await scopeLoader(mockFeatureTranslationsLoader, featureTranslationOverrides);
        const loadedLanguageTranslations = await loadedTranslations[lang]();

        expect(loadedLanguageTranslations).not.toBe(featureTranslations[lang]);
        expect(loadedLanguageTranslations.keyA).toEqual(featureTranslationOverrides[lang].keyA);
        expect(loadedLanguageTranslations.keyB).toEqual(featureTranslations[lang].keyB);
      });
    });
  });
});
