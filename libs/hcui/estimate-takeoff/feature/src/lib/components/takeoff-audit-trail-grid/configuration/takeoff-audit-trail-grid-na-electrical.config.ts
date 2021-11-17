import { Injectable } from '@angular/core';
import { Catalog, CatalogTranslated, Origin, OriginTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

 @Injectable()
export class TakeoffAuditTrailGridNaElectricalConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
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
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      { key: Catalog.Custom, translation: this.translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: this.translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: this.translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
    ];
    return sourceFilterValues;
  }

  getOriginFilterValues() {
    const originFilterValues: OriginTranslated[] = [
      { key: Origin.Manual, translation: this.translocoService.translate(`origin.${Origin.Manual}`) },
      {
        key: Object.keys(Origin).filter((x) => Origin[x] == Origin.Model3D).toString(),
        translation: this.translocoService.translate('origin.Model3D'),
      },
    ];
    return originFilterValues;
  }
}
