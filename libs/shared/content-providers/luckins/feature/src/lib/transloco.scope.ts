import { inlineTranslocoLoader, overrideJSON } from '@hcworkspace/shared/util';

export const scopeNameUK = 'luckinsProvider';
export const scopeNameSwiss = 'luckinsIghProvider';

let _overrideTranslations = {};

export const scopeLoader = (scopeName: string) => inlineTranslocoLoader((lang, root) =>
  import(`./${root}/${scopeName}/${lang}.json`).then(data => {
    const cloneData = JSON.parse(JSON.stringify(data));

    if (_overrideTranslations && _overrideTranslations[lang]) {
      overrideJSON(cloneData, _overrideTranslations[lang]);
      overrideJSON(cloneData.default, _overrideTranslations[lang]);
    }
    return cloneData;
  })
);

export const overrideTranslations = (data: any) => {
  _overrideTranslations = data;
};
