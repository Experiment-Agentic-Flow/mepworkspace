import { supportedClientCfgs } from "libs/electricaldomain/common/data-access/src/lib/common.constants";
import { availableLanguages, ProviderUiConfig } from "libs/electricaldomain/common/data-access/src/lib/common.models";

/*
For each language, the function uses Promise.all to load two JSON files asynchronously.
The first JSON file is specific to the supply component and is located in the ./assets/i18n/ directory.
The second JSON file contains common translations and is located in the ./../../../../common/assets/i18n/ directory.
Once both JSON files are loaded, the then method is called with the loaded translation objects.
These objects are destructured and merged into a single object using the spread operator (...).
The merged object contains all the translations from both the distributionboard and common translation files.
This merged object is then assigned to the corresponding language key in the accumulator object (acc).
The final result of the reduce method is an object where each language code maps to a function that loads and merges the respective translation files.
This loader object can then be used by the translation service to dynamically load the appropriate translations based on the active language.
*/
export const loader = availableLanguages.reduce((acc: any, lang) => {
    acc[lang] = () => Promise.all([
        import(`./assets/i18n/${lang}.json`),
        import(`./../../../../common/assets/i18n/${lang}.json`)
    ]).then(([supplyTranslations, commonTranslations]) => ({
        ...supplyTranslations.default,
        ...commonTranslations.default
    }));
    return acc;
}, {});

export const providerUiConfig : ProviderUiConfig[] = supportedClientCfgs.map<ProviderUiConfig>(s => ( {client: s, 
                                                                             loader: import(`./../../../../common/directives/src/assets/i18n/uiConfig/${s}.json`)
                                                                                      .then(x => x.default ? x.default : x)
                                                                                      .catch((error) => console.log(`Loading client config for ${s} => Failed. Error:`, error)),
                                                                             alias: "",
                                                                            }));
