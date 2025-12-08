import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './takeoff-selected-replacement-assembly-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffSelectedReplacementAssemblyGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffSelectedReplacementAssemblyGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      editing: { allowUpdating: false },
    });
    this.hcuiEstimatesApi.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.assemblyDescription,
      this.columnDefinitions.takeoffType,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
    ];
  }
}