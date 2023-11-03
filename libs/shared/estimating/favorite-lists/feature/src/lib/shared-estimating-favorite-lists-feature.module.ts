import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { FavoritesContentListItemResolver } from './services/content-list-item.resolver';

@NgModule({
  imports: [CommonModule, SharedEstimatingUserInterfaceIndustryToolbarModule, SharedContentListManagementFeatureModule],
  declarations: [FavoriteListsContainerComponent],
  exports: [FavoriteListsContainerComponent],
  providers: [
    {
      provide: CONTENT_LIST_ITEM_RESOLVER,
      useClass: FavoritesContentListItemResolver,
      multi: true,
    },
  ],
})
export class SharedEstimatingFavoriteListsFeatureModule {}
