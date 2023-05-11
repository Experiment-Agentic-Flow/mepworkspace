import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'graphicalTakeoffFeature';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
