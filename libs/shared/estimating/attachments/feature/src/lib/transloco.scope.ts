import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'sharedAttachmentsFeature';
export const featureTranslationImporter = (lang, root) => import(`./${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);

