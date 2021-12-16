import { scopeLoader } from '@hcworkspace/shared/util';

export const featureScopeName = 'autoCount';
export const featureTranslationImporter = (lang, root) => import(`./${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
