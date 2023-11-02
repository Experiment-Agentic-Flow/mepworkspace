import { translocoScopeFactoryProvider } from '@hcworkspace/shared/utilities/transloco';
import { sharedEstimatesFeatureScopeName } from '@hcworkspace/shared/estimating/estimates/feature';

export const featureTranslationImporter = (lang, root) => import(`./assets/${root}/${lang}.json`);
export const featureScopeFactory = translocoScopeFactoryProvider(
  sharedEstimatesFeatureScopeName,
  featureTranslationImporter
);
