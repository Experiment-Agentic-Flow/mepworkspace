import { scopeLoader } from '@hcworkspace/shared/legacy/util';

export const featureScopeName = 'takeoffAutomaticFittings';
export const featureTranslationImporter = (lang: any, root: any) => import(`./assets/${root}/${lang}.json`);
export const featureScopeLoader = scopeLoader(featureTranslationImporter);
export const featureScopeFactory = () => ({
  scope: featureScopeName,
  loader: featureScopeLoader,
});
