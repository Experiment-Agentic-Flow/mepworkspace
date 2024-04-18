import { Injectable, OnDestroy } from '@angular/core';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject, combineLatest } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { takeUntil, take } from 'rxjs/operators';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffAuditTrailGridNaElectricalConfig implements OnDestroy {
  options: MEPGridOptions;
  isEditAssemblyAfterTOEnabled = false;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
  ) {
    combineLatest([this.stateService.currencySymbol$, this.stateService.isTopazExtendedAttributesEnabled$])
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(([currencySymbol, isTopazExtendedAttributesEnabled]) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(isTopazExtendedAttributesEnabled),
      });

      this.options.currencySymbol = currencySymbol;
    });

    this.stateService.featureDevEditAssemblyAfterTO$.pipe(take(1)).subscribe((enabled) => {
      this.isEditAssemblyAfterTOEnabled = enabled;
    });
  }

  private getGridColumns(isTopazExtendedAttributesEnabled: boolean) {
    const columns = [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.quantityCountLength,
      this.columnDefinitions.attachments,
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

    if(isTopazExtendedAttributesEnabled) {
      columns.splice(5, 0, this.columnDefinitions.material, this.columnDefinitions.color, this.columnDefinitions.finish);
    }

    return columns;
  }

  getSourceFilterValues() {
    let sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      {
        key: Catalog.Custom,
        translation: !this.isEditAssemblyAfterTOEnabled
          ? this.translocoService.translate(`source.${Catalog.Custom}`)
          : this.translocoService.translate(`source.EstimateItems`),
      },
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
        translation: !this.isEditAssemblyAfterTOEnabled
          ? this.translocoService.translate(`source.${Catalog.CustomAssembly}`)
          : this.translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: this.translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
      {
        key: Catalog.UpcCode,
        translation: this.translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: this.translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: this.translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
    ];

    return sourceFilterValues;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
