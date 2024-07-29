import { Injectable, OnDestroy } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TypicalItemsGridColumnDefinition } from './typical-items-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { Subject, takeUntil } from 'rxjs';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class TypicalItemsGridConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();
  constructor(
    private columnDefinitions: TypicalItemsGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private translocoService: TranslocoService
  ) {
    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntil(this.unsubscribe$)).subscribe((currencySymbol) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(),
      });
      this.options.currencySymbol = currencySymbol;
    });
  }

  getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const columns = [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.material,
      this.columnDefinitions.color,
      this.columnDefinitions.finish,
      ...this.columnDefinitions.wbsColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.quantityCountLength,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
      this.columnDefinitions.origin,
      this.columnDefinitions.source,
    ];

    return columns;
  }

  getSourceFilterValues() {
    const sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Custom,
        translation: this.translocoService.translate(`typicals.typicalItems.source.EstimateItems`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.TopazComponent}`),
      },
      {
        key: Catalog.UpcCode,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.Assemblies}`),
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: this.translocoService.translate(`typicals.typicalItems.source.${Catalog.AssemblyLibrary}`),
      },
    ];

    return sourceFilterValues;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
