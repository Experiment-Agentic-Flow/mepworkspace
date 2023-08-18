import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';

@NgModule({
  imports: [CommonModule, SharedEstimatingUserInterfaceIndustryToolbarModule],
  declarations: [FavoriteListsContainerComponent],
  exports: [FavoriteListsContainerComponent]
})
export class SharedEstimatingFavoriteListsFeatureModule {}
