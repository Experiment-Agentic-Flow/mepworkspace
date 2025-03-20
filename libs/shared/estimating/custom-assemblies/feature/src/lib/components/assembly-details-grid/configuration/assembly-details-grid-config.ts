import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class AssemblyDetailsGridConfig {

  constructor(
    public columnDefinitions: AssemblyDetailsGridColumnDefinition,
    private regionService: RegionService,
    private applicationSettingsApi: ApplicationSettingsApi,
  ) { }

  getGridOptions = (assemblyCategory: string): MEPGridOptions => {
      return createGridOptions({
        columns: this.getGridColumns(assemblyCategory),
        currencySymbol: this.regionService.getCurrencySymbolBasedOnRegion(this.applicationSettingsApi.region()),
      });
  }

  private getGridColumns(assemblyCategory: string) {
    const gridColumns = [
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
      this.columnDefinitions.source,
    ];

    if (assemblyCategory === AssemblyCategory.Designation) {
      return [this.columnDefinitions.quotedItem, ...gridColumns];
    }
    return gridColumns;
  }
}
