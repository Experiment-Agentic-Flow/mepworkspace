import { catalogShareFeatureRoutes } from './catalog-share.routes';
import { CatalogSharePlaceholderComponent } from './containers/catalog-share-placeholder.component';
import { featureScopeFactory, featureScopeName, featureTranslationImporter } from './transloco.scope';

describe('AssetIqPortalCatalogShareFeatureModule wiring', () => {
  it('should expose a route for the placeholder component', () => {
    expect(catalogShareFeatureRoutes).toEqual([
      {
        path: '',
        component: CatalogSharePlaceholderComponent,
      },
    ]);
  });

  it('should provide the catalogShare Transloco scope factory', () => {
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
