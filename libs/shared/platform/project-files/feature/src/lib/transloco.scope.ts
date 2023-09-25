import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'projectFilesFeature';

export const featureTranslationImporter = (lang: any, root: any) => import(`./${root}/${lang}.json`);
export const featureScopeLoader = (translations: any) => scopeLoader(featureTranslationImporter, translations);
