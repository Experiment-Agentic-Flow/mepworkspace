import { overrideJSON } from "../json.util";

export const inlineTranslocoLoader = (importer, availableLangs = ['en-US', 'en-GB', 'de', 'fr'], root = 'i18n') => {
  return availableLangs.reduce((acc, lang) => {
    acc[lang] = () => importer(lang, root);
    return acc;
  }, {});
};

export const scopeLoader = (featureImporter: (lang, root) => Promise<any>, overrideTranslations?: any) => {
  const importer = (lang, root) => {
    return featureImporter(lang, root).then((data) => {
      const cloneData = JSON.parse(JSON.stringify(data));
      
      if(overrideTranslations && overrideTranslations[lang]) {
        overrideJSON(cloneData, overrideTranslations[lang]);
        overrideJSON(cloneData.default, overrideTranslations[lang]);
      }
      
      return cloneData;
    });
  };

  return inlineTranslocoLoader(importer);
};