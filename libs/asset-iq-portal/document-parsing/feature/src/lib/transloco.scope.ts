import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'documentParsing';
export const featureTranslationImporter = (lang, root) => {
  const resolvedLang = lang === 'en-GB' ? 'en-US' : lang;
  return import(`./assets/${root}/${resolvedLang}.json`);
};
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
