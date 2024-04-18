import { Injectable, OnDestroy } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { Subject, combineLatest } from 'rxjs';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class SummaryGridNaMechanicalConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  constructor(private columnDefinitions: SummaryGridColumnDefinition, private stateService: StateService) {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$, this.stateService.currencySymbol$, this.stateService.isTopazExtendedAttributesEnabled$, this.stateService.isTopazDiscoveryNaMechEnabled$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([selectedEstimateId, userId]) => selectedEstimateId != null && userId != null)
      )
      .subscribe(([selectedEstimateId, userId, currencySymbol, isTopazExtendedAttributesEnabled, isTopazDiscoveryNaMechEnabled]) => {
        this.options = createGridOptions({
          columns: this.getGridColumns(isTopazExtendedAttributesEnabled, isTopazDiscoveryNaMechEnabled),
        });

        this.options.currencySymbol = currencySymbol;

        const gridStorageKey = `summary-grid-user-state-${userId}-estimateId-${selectedEstimateId}`;
        this.options.stateStoring.storageKey = gridStorageKey;
      });
  }

  private getGridColumns(isTopazExtendedAttributesEnabled: boolean, isTopazDiscoveryNaMechEnabled: boolean) {
    const columns = [
      this.columnDefinitions.itemId,
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.drawing,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.supplier,
      this.columnDefinitions.quotes,
      this.columnDefinitions.quantity,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.priceTotal,
      this.columnDefinitions.laborTotal,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
    ];

    if(isTopazExtendedAttributesEnabled && isTopazDiscoveryNaMechEnabled) {
      columns.splice(7, 0, this.columnDefinitions.material, this.columnDefinitions.color, this.columnDefinitions.finish);
    }

    return columns;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
