import { DocumentParsingPlaceholderComponent } from './containers/document-parsing-placeholder.component';
import { documentParsingFeatureRoutes } from './document-parsing.routes';
import { featureScopeFactory, featureScopeName, featureTranslationImporter } from './transloco.scope';

describe('AssetIqPortalDocumentParsingFeatureModule wiring', () => {
  it('should expose a route for the placeholder component', () => {
    expect(documentParsingFeatureRoutes).toEqual([
      {
        path: '',
        component: DocumentParsingPlaceholderComponent,
      },
    ]);
  });

  it('should provide the documentParsing Transloco scope factory', () => {
    const scope = featureScopeFactory();

    expect(scope.scope).toBe(featureScopeName);
    expect(scope.loader['en-US']).toBeDefined();
    expect(scope.loader['en-GB']).toBeDefined();
  });

  it('should resolve en-GB translations from en-US', async () => {
    const enUs = await featureTranslationImporter('en-US', 'i18n');
    const enGb = await featureTranslationImporter('en-GB', 'i18n');

    expect(enGb).toEqual(enUs);
  });
});
