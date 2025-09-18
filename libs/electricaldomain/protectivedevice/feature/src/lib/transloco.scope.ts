import { supportedClientCfgs } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { availableLanguages, ProviderUiConfig } from '../../../../common/data-access/src/lib/common.models';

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

export const providerUiConfig: ProviderUiConfig[] = supportedClientCfgs.map<ProviderUiConfig>(s => ({
  client: s,
  loader: import(`./../../../../common/directives/src/assets/i18n/uiConfig/${s}.json`)
    .then(x => x.default ? x.default : x)
    .catch((error) => console.log(`Loading client config for ${s} => Failed. Error:`, error)),
  alias: "",
}));