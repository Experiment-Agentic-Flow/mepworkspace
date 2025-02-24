import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class AssemblyDetailsGridConfig {
  options: MEPGridOptions;

  constructor(public columnDefinitions: AssemblyDetailsGridColumnDefinition, private regionService: RegionService, private applicationSettingsApi: ApplicationSettingsApi) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      currencySymbol : this.regionService.getCurrencySymbolBasedOnRegion(this.applicationSettingsApi.region())
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.quotedItem,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.base,
      this.columnDefinitions.quantity,
      this.columnDefinitions.frequency,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.manufacturerName,
      this.columnDefinitions.installationType,
      this.columnDefinitions.color,
      this.columnDefinitions.material,
      this.columnDefinitions.finish,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
    ];
  }
}
