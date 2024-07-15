import { availableLanguages } from "../data-access/src/lib/common.models";

export const componentSpecificLoader = availableLanguages.reduce((acc: any, lang) => {
  acc[lang] = () => import(`../assets/i18n/${lang}.json`);
  return acc;
}, {});
