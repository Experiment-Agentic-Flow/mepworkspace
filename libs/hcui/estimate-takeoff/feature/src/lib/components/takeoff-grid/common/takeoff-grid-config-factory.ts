import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffGridNaElectricalConfig } from '../takeoff-grid-na-electrical/takeoff-grid-na-electrical.config';
import { TakeoffGridNaMechanicalConfig } from '../takeoff-grid-na-mechanical/takeoff-grid-na-mechanical.config';
import { TakeoffGridSwissConfig } from '../takeoff-grid-swiss/takeoff-grid-swiss.config';
import { TakeoffGridUkConfig } from '../takeoff-grid-uk/takeoff-grid-uk.config';

@Injectable({ providedIn: 'root' })
export class TakeoffGridConfigFactory {
  constructor(
    private northAmericaElectricalConfig: TakeoffGridNaElectricalConfig,
    private northAmericaMechanicalConfig: TakeoffGridNaMechanicalConfig,
    private swissConfig: TakeoffGridSwissConfig,
    private ukConfig: TakeoffGridUkConfig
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
