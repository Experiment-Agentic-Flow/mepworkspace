import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ItemListGridNaElectricalConfig } from './item-list-grid-na-electrical.config';
import { ItemListGridNaMechanicalConfig } from './item-list-grid-na-mechanical.config';
import { ItemListGridSwissConfig } from './item-list-grid-swiss.config';
import { ItemListGridUkConfig } from './item-list-grid-uk.config';

@Injectable({
  providedIn: 'root'
})
export class ItemListGridConfigFactory {
  constructor(
    private gridConfigNAMechancial: ItemListGridNaMechanicalConfig,
    private gridConfigNAElectrical: ItemListGridNaElectricalConfig,
    private gridConfigUK: ItemListGridUkConfig,
    private gridConfigSwiss: ItemListGridSwissConfig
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
