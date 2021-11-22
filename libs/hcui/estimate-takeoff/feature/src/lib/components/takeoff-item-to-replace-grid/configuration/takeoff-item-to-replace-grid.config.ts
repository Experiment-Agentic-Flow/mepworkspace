import { Injectable } from '@angular/core';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { TakeoffItemToReplaceGridColumnDefinition } from './takeoff-item-to-replace-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

 @Injectable()
export class TakeoffItemToReplaceGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffItemToReplaceGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      editing: {allowUpdating: false},
    });
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.workBreakdown,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.quantity,
      this.columnDefinitions.attachments,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
      this.columnDefinitions.origin,
      this.columnDefinitions.source,
    ];
  }

  getSourceFilterValues() {
    const sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.BuildingData,
        translation: this.translocoService.translate(`source.${Catalog.BuildingData}`),
      },
      { key: Catalog.Custom, translation: this.translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
    ];
    return sourceFilterValues;
  }
}
