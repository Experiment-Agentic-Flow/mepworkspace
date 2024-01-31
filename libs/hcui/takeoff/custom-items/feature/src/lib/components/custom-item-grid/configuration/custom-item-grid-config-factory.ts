import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridNaElectricalConfig } from './custom-item-grid-na-electrical.config';
import { CustomItemGridNaMechanicalConfig } from './custom-item-grid-na-mechanical.config';
import { CustomItemGridUkConfig } from './custom-item-grid-uk.config';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class CustomItemGridConfigFactory {
  constructor(
    private northAmericaElectricalConfig: CustomItemGridNaElectricalConfig,
    private northAmericaMechanicalConfig: CustomItemGridNaMechanicalConfig,
    private ukConfig: CustomItemGridUkConfig
  ) {}

  public getGridOptions(gridType: ContentViewType): MEPGridOptions {
    switch (gridType) {
      case ContentViewType.NAElectrical: {
        return this.northAmericaElectricalConfig.options;
      }
      case ContentViewType.NAMechanical: {
        return this.northAmericaMechanicalConfig.options;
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
