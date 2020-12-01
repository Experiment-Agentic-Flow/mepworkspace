import { inlineTranslocoLoader, overrideJSON } from '@hcworkspace/shared/util';

export const scopeNameUK = 'luckinsProvider';
export const scopeNameSwiss = 'luckinsIghProvider';

let _overrideTranslation = {};

export const scopeLoader = (scopeName: string) => inlineTranslocoLoader((lang, root) =>
  import(`./${root}/${scopeName}/${lang}.json`).then(data => {
    const cloneData = JSON.parse(JSON.stringify(data));

    if (_overrideTranslation && _overrideTranslation[lang]) {
      overrideJSON(cloneData, _overrideTranslation[lang]);
      overrideJSON(cloneData.default, _overrideTranslation[lang]);
    }
    return cloneData;
  })
);

export const overrideTranslation = (data: any) => {
  _overrideTranslation = data;
};
