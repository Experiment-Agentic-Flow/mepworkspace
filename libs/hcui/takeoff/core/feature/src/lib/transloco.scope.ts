import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'coreTakeoffFeature';
export const featureTranslationImporter = (lang: any, root: any) => import(`./${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
