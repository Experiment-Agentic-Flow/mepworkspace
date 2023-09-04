import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsFacade } from './+state/favorite-lists.facade';

@NgModule({
  imports: [CommonModule],
  providers: [FavoriteListsFacade],
})
export class SharedEstimatingFavoriteListsDataAccessModule {}
