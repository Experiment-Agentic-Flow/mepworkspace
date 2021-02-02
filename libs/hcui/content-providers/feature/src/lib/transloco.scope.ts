import { inlineTranslocoLoader, overrideJSON } from "@hcworkspace/shared/util"

export const scopeName = "contentProviders"

let _overrideTranslations = {};

export const scopeLoader = inlineTranslocoLoader((lang, root) =>
    import(`./${root}/${lang}.json`).then(data => {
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
