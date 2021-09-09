import { cloneDeep } from 'lodash';
import { Injectable } from '@angular/core';
import { CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';

@Injectable({
  providedIn: 'root',
})
export class TakeoffAuditTrailGridConfigFactory {
  constructor(
    private gridConfigNAMechancial: TakeoffAuditTrailGridNaMechanicalConfig,
    private gridConfigNAElectrical: TakeoffAuditTrailGridNaElectricalConfig,
    private gridConfigUK: TakeoffAuditTrailGridUkConfig,
    private gridConfigSwiss: TakeoffAuditTrailGridSwissConfig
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
        // return this.gridConfigSwiss.options;
        {
            const options = cloneDeep(this.gridConfigSwiss.options);
            options.columns = this.gridConfigSwiss.getGridColumns();
            return options;
        }
    }
  };

  getSourceFilterValues = (viewType: ContentViewType): CatalogTranslated[] => {
    switch (viewType) {
      case ContentViewType.NAMechanical:
        return this.gridConfigNAMechancial.getSourceFilterValues();
      case ContentViewType.NAElectrical:
        return this.gridConfigNAElectrical.getSourceFilterValues();
      case ContentViewType.UK:
        return this.gridConfigUK.getSourceFilterValues();
      case ContentViewType.Swiss:
        return this.gridConfigSwiss.getSourceFilterValues();
    }
  };
}
