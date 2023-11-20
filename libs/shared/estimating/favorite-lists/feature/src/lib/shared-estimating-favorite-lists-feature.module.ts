import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { FavoritesListItemResolver } from './services/favorites-list-item.resolver';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedEstimatingUserInterfaceIndustryToolbarModule,
    SharedContentListManagementFeatureModule,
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
