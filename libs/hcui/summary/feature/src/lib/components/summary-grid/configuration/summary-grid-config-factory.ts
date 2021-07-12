import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SummaryGridNaElectricalConfig } from './summary-grid-na-electrical.config';
import { SummaryGridNaMechanicalConfig } from './summary-grid-na-mechanical.config';
import { SummaryGridSwissConfig } from './summary-grid-swiss.config';
import { SummaryGridUkConfig } from './summary-grid-uk.config';

@Injectable({
  providedIn: 'root'
})
export class SummaryGridConfigFactory {
  constructor(
    private gridConfigNAMechancial: SummaryGridNaMechanicalConfig,
    private gridConfigNAElectrical: SummaryGridNaElectricalConfig,
    private gridConfigUK: SummaryGridUkConfig,
    private gridConfigSwiss: SummaryGridSwissConfig
  ) {}

  getGridOptions = (viewType: ContentViewType): MEPGridOptions => {
    switch (viewType) {
      case ContentViewType.NAMechanical:
        return this.gridConfigNAMechancial.options;
      case ContentViewType.NAElectrical:
        return this.gridConfigNAElectrical.options;
      case ContentViewType.UK:
        return this.gridConfigUK.options;
      case ContentViewType.Swiss:
        return this.gridConfigSwiss.options;
    }
  };
}
