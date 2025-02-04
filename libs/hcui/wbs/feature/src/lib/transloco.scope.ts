import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'hcuiWbsFeature';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
