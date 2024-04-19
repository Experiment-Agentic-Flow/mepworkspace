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
export class TakeoffAuditTrailGridNaMechanicalConfig implements OnDestroy {
  options: MEPGridOptions;
  isEditAssemblyAfterTOEnabled = false;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {

    combineLatest([this.stateService.currencySymbol$, this.stateService.isTopazExtendedAttributesEnabled$, this.stateService.isTopazDiscoveryNaMechEnabled$])
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(([currencySymbol, isTopazExtendedAttributesEnabled, isTopazDiscoveryNaMechEnabled]) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(isTopazExtendedAttributesEnabled, isTopazDiscoveryNaMechEnabled),
      });

      this.options.currencySymbol = currencySymbol;
    });

    this.stateService.featureDevEditAssemblyAfterTO$.pipe(take(1)).subscribe((enabled) => {
      this.isEditAssemblyAfterTOEnabled = enabled;
    });
  }

  private getGridColumns(isTopazExtendedAttributesEnabled: boolean, isTopazDiscoveryNaMechEnabled: boolean) {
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

    if(isTopazExtendedAttributesEnabled && isTopazDiscoveryNaMechEnabled) {
      columns.splice(5, 0, this.columnDefinitions.material, this.columnDefinitions.color, this.columnDefinitions.finish);
    }

    return columns;
  }

  getSourceFilterValues() {
    const sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.BuildingData,
        translation: this.translocoService.translate(`source.${Catalog.BuildingData}`),
      },
      { key: Catalog.Custom,
        translation: !this.isEditAssemblyAfterTOEnabled
          ? this.translocoService.translate(`source.${Catalog.Custom}`)
          : this.translocoService.translate(`source.EstimateItems`),
        },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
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
        key: Catalog.CustomAssembly,
        translation: !this.isEditAssemblyAfterTOEnabled
          ? this.translocoService.translate(`source.${Catalog.CustomAssembly}`)
          : this.translocoService.translate(`source.${Catalog.EstimateAssembly}`)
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
