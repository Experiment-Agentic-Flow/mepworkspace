import { TakeoffGridColumnDefinition } from '../common/takeoff-grid-column-definition';
import { Injectable } from "@angular/core";
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { StateService } from "../../../application-services/state.service";

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
    providedIn: 'root'
  })
export class TakeoffGridNaMechanicalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: TakeoffGridColumnDefinition, stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns()
    });
    stateService.currencySymbol$.subscribe(symbol => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.material,
      this.columnDefinitions.itemType,
      this.columnDefinitions.size,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.price,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.quantityIs
    ];
  }
}
