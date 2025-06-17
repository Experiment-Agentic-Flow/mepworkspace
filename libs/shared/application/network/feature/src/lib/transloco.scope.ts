import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'networkFeature';
export const featureTranslationImporter = (lang: any, root: any) => import(`./${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
