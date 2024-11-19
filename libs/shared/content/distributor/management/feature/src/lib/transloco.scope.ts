import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';

export const featureScopeName = 'distributorManagement';
export const featureTranslationImporter = (lang, root) => {
    var translations = import(`./${root}/${lang}.json`);
    return translations;
};
export const featureScopeFactory = translocoScopeFactoryProvider(featureScopeName, featureTranslationImporter);
