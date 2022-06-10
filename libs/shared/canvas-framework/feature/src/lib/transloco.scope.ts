import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'canvas';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
