import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteListsProvider } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';

@Injectable({ providedIn: 'root' })
export class ListCategoriesFactory {
  constructor() {}

  getListCategories(provider: FavoriteListsProvider): Array<string> {
    switch (provider) {
      case FavoriteListsProvider.Electrical:
        return ['Favorites', DiscriminatorIndustry.Electrical];
      case FavoriteListsProvider.Mechanical:
        return ['Favorites', DiscriminatorIndustry.Mechanical];
      case FavoriteListsProvider.HVAC:
        return ['Favorites', DiscriminatorIndustry.HVAC];
      default:
        throw new Error(`Unable to provide list categories for the specified provider: ${provider}`);
    }
  }
}
