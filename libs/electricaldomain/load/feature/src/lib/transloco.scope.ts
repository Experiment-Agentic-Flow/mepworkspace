import { availableLanguages } from "libs/electricaldomain/common/data-access/src/lib/common.models";

export const loader = availableLanguages.reduce((acc: any, lang) => {
    acc[lang] = () => import(`./assets/i18n/${lang}.json`);
    return acc;
}, {});
