import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'modelsFeature';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
