import { scopeLoader} from '@hcworkspace/shared/util';

export const featureScopeName = 'mepGrid';
export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
export const featureScopeLoaderWithOverride = (overrides) => scopeLoader(featureTranslationImporter, overrides)

