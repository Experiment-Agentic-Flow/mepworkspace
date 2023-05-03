import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'sharedGraphicalTakeoffFeature';
export const featureTranslationImporter = (lang: any, root: any) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);

