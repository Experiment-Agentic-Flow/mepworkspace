import { CHProviderConfig } from './regions/ch-provider.config';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridType } from './data-grid-type';
import { Injectable } from '@angular/core';
import { NorthAmericaElectricalProviderConfig } from './regions/north-america-electrical-provider.config';
import { NorthAmericaMechanicalProviderConfig } from './regions/north-america-mechanical-provider.config';
import { UKProviderConfig } from './regions/uk-provider.config';

@Injectable({ providedIn: 'root' })
export class DataGridConfigFactory {
  public getGridConfig(gridType: DataGridType, translocoService: TranslocoService) {
    switch (gridType) {
      case DataGridType.NAElectrical: {
        return new NorthAmericaElectricalProviderConfig(translocoService).gridConfig;
      }
      case DataGridType.NAMechanical: {
        return new NorthAmericaMechanicalProviderConfig(translocoService).gridConfig;
      }
      case DataGridType.CH: {
        return new CHProviderConfig(translocoService).gridConfig;
      }
      case DataGridType.UK: {
        return new UKProviderConfig(translocoService).gridConfig;
      }
      default: {
        break;
      }
    }
  }
}
