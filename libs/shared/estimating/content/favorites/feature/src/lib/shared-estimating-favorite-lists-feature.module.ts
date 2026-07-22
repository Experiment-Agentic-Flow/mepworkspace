import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { FavoritesListItemResolver } from './services/favorites-list-item.resolver';
//import { SharedEstimatingContentProviderFavoriteListsFeatureModule } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentListManagementFeatureModule,
    //SharedEstimatingContentProviderFavoriteListsFeatureModule,
  ],
  declarations: [FavoriteListsContainerComponent],
  exports: [FavoriteListsContainerComponent],
  providers: [
    {
      provide: CONTENT_LIST_ITEM_RESOLVER,
      useClass: FavoritesListItemResolver,
      multi: true,
    },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingFavoriteListsFeatureModule {}
