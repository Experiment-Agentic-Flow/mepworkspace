import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'estimateTakeoffFeature';

// Import translations directly from the i18n directory inside lib
export const featureTranslationImporter = (lang) => import(`./i18n/${lang}.json`);

export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
