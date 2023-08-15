import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'livecountGraphical';
export const featureTranslationImporter = (lang, root) => import(`./${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
