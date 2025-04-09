import { supportedClientCfgs } from "../data-access/src/lib/common.constants";
import { availableLanguages, ProviderUiConfig } from "../data-access/src/lib/common.models";

export const componentSpecificLoader = availableLanguages.reduce((acc: any, lang) => {
  acc[lang] = () => import(`../assets/i18n/${lang}.json`);
  return acc;
}, {});

export const providerUiConfig: ProviderUiConfig[] = supportedClientCfgs.map<ProviderUiConfig>(s => ({
    client: s,
    loader: import(`./../directives/src/assets/i18n/uiConfig/${s}.json`)
        .then(x => x.default ? x.default : x)
        .catch((error) => console.log(`Loading client config for ${s} => Failed. Error:`, error)),
    alias: "",
}));
