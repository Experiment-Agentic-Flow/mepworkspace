import { Injectable } from '@angular/core';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class TakeoffAuditTrailGridNaElectricalConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns()
    });
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.source,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.workBreakdown,
      this.columnDefinitions.quantity,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
    ];
  }

  getSourceFilterValues() {
    const sourceFilterValues: CatalogTranslated[] = [
      {
        catalogKey: Catalog.Assemblies,
        catalogTranslation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      { catalogKey: Catalog.Custom, catalogTranslation: this.translocoService.translate(`source.${Catalog.Custom}`) },
      {
        catalogKey: Catalog.ItemLibrary,
        catalogTranslation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        catalogKey: Catalog.TopazNaElectrical,
        catalogTranslation: this.translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
    ];
    return sourceFilterValues;
  }
}
