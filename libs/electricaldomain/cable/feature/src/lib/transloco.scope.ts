// import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';
// export const featureScopeName = 'cable';
// export const featureTranslationImporter = (root:string,lang:string) => import(`./assets/${root}/${featureScopeName}/${lang}.json`);
// export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, loader);

import { availableLanguages } from "libs/electricaldomain/common/data-access/src/lib/common.models";

export const loader = availableLanguages.reduce((acc: any, lang) => {
  acc[lang] = () => import(`./assets/i18n/${lang}.json`);
  return acc;
}, {});


export function loaderfn(path: string) : any {
  ['en', 'nl'].reduce((acc: any, lang, path) => {
    acc[lang] = () => import(`./${path}/assets/i18n/${lang}.json`);
    return acc;
  }, {});
}

