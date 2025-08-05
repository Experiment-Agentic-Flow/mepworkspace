import { Injectable, OnDestroy } from '@angular/core';
import { AssemblyCategory, Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject, combineLatest } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { takeUntil, take } from 'rxjs/operators';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffAuditTrailGridNaElectricalConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private translocoService: TranslocoService,
    private hcuiEstiamtesApi: HcuiEstimatesApi,
  ) {
    this.hcuiEstiamtesApi.currencySymbol$.pipe(takeUntil(this.unsubscribe$)).subscribe((currencySymbol) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(),
      });

      this.options.currencySymbol = currencySymbol;
    });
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
      ...this.columnDefinitions.workBreakdownExtendedColumns,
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
      this.columnDefinitions.createdDate,
    ];

    return columns;
  }

  getSourceFilterValues() {
    const sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.AssemblyLibrary,
        translation: this.translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.CustomLibrary`),
      },
      {
        key: AssemblyCategory.Designation,
        translation: this.translocoService.translate(`source.Designation`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: this.translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      { key: Catalog.Custom, translation: this.translocoService.translate(`source.EstimateItems`) },
      {
        key: Catalog.UpcCode,
        translation: this.translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: this.translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
      {
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      {
        key: Catalog.Typical,
        translation: this.translocoService.translate(`source.${Catalog.Typical}`),
      },
    ];
    return sourceFilterValues;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
