import { SwissProviderConfig } from './regions/swiss-provider.config';
import { DataGridRegion } from './data-grid-region';
import { Injectable } from '@angular/core';
import { NorthAmericaElectricalProviderConfig } from './regions/north-america-electrical-provider.config';
import { NorthAmericaMechanicalProviderConfig } from './regions/north-america-mechanical-provider.config';
import { UKProviderConfig } from './regions/uk-provider.config';

@Injectable({ providedIn: 'root' })
export class DataGridConfigFactory {
  constructor(
    private northAmericaElectricalProviderConfig: NorthAmericaElectricalProviderConfig,
    private northAmericaMechanicalProviderConfig: NorthAmericaMechanicalProviderConfig,
    private swissProviderConfig: SwissProviderConfig,
    private ukProviderConfig: UKProviderConfig
  ) {}

  public getGridConfig(gridType: DataGridRegion) {
    switch (gridType) {
      case DataGridRegion.NAElectrical: {
        return this.northAmericaElectricalProviderConfig.gridConfig;
      }
      case DataGridRegion.NAMechanical: {
        return this.northAmericaMechanicalProviderConfig.gridConfig;
      }
      case DataGridRegion.Swiss: {
        return this.swissProviderConfig.gridConfig;
      }
      case DataGridRegion.UK: {
        return this.ukProviderConfig.gridConfig;
      }
      default: {
        break;
      }
    }
  }
}
