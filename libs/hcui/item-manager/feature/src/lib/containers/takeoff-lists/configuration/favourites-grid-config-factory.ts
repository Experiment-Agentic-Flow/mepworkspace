import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { FavouritesGridNaElectricalConfig } from './Favourites-grid-na-electrical.config';
import { FavouritesGridNaMechanicalConfig } from './Favourites-grid-na-mechanical.config';
import { FavouritesGridSwissConfig } from './Favourites-grid-swiss.config';
import { FavouritesGridUkConfig } from './favourites-grid-uk.config';

@Injectable({ providedIn: 'root' })
export class FavouritesGridConfigFactory {
  constructor(
    private northAmericaElectricalConfig: FavouritesGridNaElectricalConfig,
    private northAmericaMechanicalConfig: FavouritesGridNaMechanicalConfig,
    private swissConfig: FavouritesGridSwissConfig,
    private ukConfig: FavouritesGridUkConfig
  ) {}

  public getGridOptions(gridType: ContentViewType) {
    switch (gridType) {
      case ContentViewType.NAElectrical: {
        return this.northAmericaElectricalConfig.options;
      }
      case ContentViewType.NAMechanical: {
        return this.northAmericaMechanicalConfig.options;
      }
      case ContentViewType.Swiss: {
        return this.swissConfig.options;
      }
      case ContentViewType.UK: {
        return this.ukConfig.options;
      }
      default: {
        break;
      }
    }
  }
}
