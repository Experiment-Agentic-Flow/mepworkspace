import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'sharedEstimatingUserInterfaceIndustryToolbar';
export const featureTranslationImporter = (lang: any, root: any) => import(`./assets/${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
