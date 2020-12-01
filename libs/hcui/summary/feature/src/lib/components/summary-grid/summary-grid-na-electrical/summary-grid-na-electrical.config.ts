import { Injectable } from "@angular/core";
import { defaultMEPGridConfig, MEPGridConfig } from '@hcworkspace/hcui/shared/ui';
import { StateService } from "../../../application-services/state.service";
import { SummaryGridColumnDefinition } from "../common/summary-grid-column-definition";

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
    providedIn: 'root'
  })
export class SummaryGridNaElectricalConfig {
  config: MEPGridConfig;

  constructor(private columnDefinitions: SummaryGridColumnDefinition, stateService: StateService) {
    this.config = { ...defaultMEPGridConfig };
    this.config.columns = this.getGridColumns();
    stateService.currencySymbol$.subscribe(symbol => {
      this.config.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.vendor,
      this.columnDefinitions.quantity,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor
    ];
  }
}