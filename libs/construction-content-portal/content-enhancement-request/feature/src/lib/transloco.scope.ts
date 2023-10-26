import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'contentEnhancementRequest';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
