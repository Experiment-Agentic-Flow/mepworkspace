import { SwissProviderConfig } from './regions/swiss-provider.config';
import { Injectable } from '@angular/core';
import { NorthAmericaElectricalProviderConfig } from './regions/north-america-electrical-provider.config';
import { NorthAmericaMechanicalProviderConfig } from './regions/north-america-mechanical-provider.config';
import { UKProviderConfig } from './regions/uk-provider.config';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

@Injectable({ providedIn: 'root' })
export class DataGridConfigFactory {
  constructor(
    private northAmericaElectricalProviderConfig: NorthAmericaElectricalProviderConfig,
    private northAmericaMechanicalProviderConfig: NorthAmericaMechanicalProviderConfig,
    private swissProviderConfig: SwissProviderConfig,
    private ukProviderConfig: UKProviderConfig
  ) {}

  public getGridConfig(gridType: ContentViewType) {
    switch (gridType) {
      case ContentViewType.NAElectrical: {
        return this.northAmericaElectricalProviderConfig.gridConfig;
      }
      case ContentViewType.NAMechanical: {
        return this.northAmericaMechanicalProviderConfig.gridConfig;
      }
      case ContentViewType.Swiss: {
        return this.swissProviderConfig.gridConfig;
      }
      case ContentViewType.UK: {
        return this.ukProviderConfig.gridConfig;
      }
      default: {
        break;
      }
    }
  }
}
