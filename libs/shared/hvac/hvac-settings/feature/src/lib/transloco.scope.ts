import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'hvacSettings';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
