import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const scopeName = 'takeoffCustomItemsDataAccess';
export const featureTranslationImporter = (lang: any, root: any) => import(`./${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
