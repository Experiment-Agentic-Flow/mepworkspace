import { availableLanguages } from '../../../../common/data-access/src/lib/common.models';

export const loader = availableLanguages.reduce((acc: any, lang) => {
  acc[lang] = () =>
    Promise.all([
      import(`./assets/i18n/${lang}.json`), 
      import(`./../../../../common/assets/i18n/${lang}.json`)
    ]).then(
      ([pdTranslations, commonTranslations]) => ({
        ...pdTranslations.default,
        ...commonTranslations.default,
      })
    );
  return acc;
}, {});
