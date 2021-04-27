import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { FavouritesGridConfig } from './Favourites-grid.config';
@Injectable({ providedIn: 'root' })
export class FavouritesGridConfigFactory {
  constructor(
    private favouritesConfig: FavouritesGridConfig,
  ) {}

  public getGridOptions() {
    return this.favouritesConfig.options;
  }
}
