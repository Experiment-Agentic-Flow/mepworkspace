import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CatalogSharePlaceholderComponent } from './containers/catalog-share-placeholder.component';
import { catalogShareFeatureRoutes } from './catalog-share.routes';
import { featureScopeFactory } from './transloco.scope';

export { catalogShareFeatureRoutes } from './catalog-share.routes';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, RouterModule.forChild(catalogShareFeatureRoutes)],
  declarations: [CatalogSharePlaceholderComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AssetIqPortalCatalogShareFeatureModule {}
