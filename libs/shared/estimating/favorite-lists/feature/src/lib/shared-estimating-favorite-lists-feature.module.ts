import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';

@NgModule({
  imports: [CommonModule],
  declarations: [FavoriteListsContainerComponent],
  exports: [FavoriteListsContainerComponent]
})
export class SharedEstimatingFavoriteListsFeatureModule {}
