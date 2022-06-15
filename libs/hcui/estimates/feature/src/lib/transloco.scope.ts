import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'mepEstimates';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = (translations: any) => scopeLoader(featureTranslationImporter, translations);
