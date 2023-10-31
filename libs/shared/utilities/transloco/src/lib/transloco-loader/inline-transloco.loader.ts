import { overrideJSON } from '../json.util';

export const inlineTranslocoLoader = (
  importer,
  availableLangs = ['en-US', 'en-GB', 'de', 'fr', 'nl'],
  root = 'i18n'
) => {
  return availableLangs.reduce((acc, lang) => {
    acc[lang] = () => importer(lang, root);
    return acc;
  }, {});
};

export const scopeLoader = (importer, overrideTranslations?: any) => {
  const importerWithOverrides = (lang, root) => {
    return importer(lang, root).then((data) => {
      const cloneData = JSON.parse(JSON.stringify(data));

      if (overrideTranslations && overrideTranslations[lang]) {
        overrideJSON(cloneData, overrideTranslations[lang]);
        overrideJSON(cloneData.default, overrideTranslations[lang]);
      }

      return cloneData;
    });
  };

  return inlineTranslocoLoader(importerWithOverrides);
};

export const translocoScopeFactoryProvider = (featureScopeName, featureTranslationImporter) => () => ({
  scope: featureScopeName,
  loader: scopeLoader(featureTranslationImporter),
});
