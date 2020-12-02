export const inlineTranslocoLoader = (importer, availableLangs = ['en-US', 'en-GB', 'de', 'fr'], root = 'i18n') => {
  return availableLangs.reduce((acc, lang) => {
    acc[lang] = () => importer(lang, root);
    return acc;
  }, {});
};
