import { Injectable, OnDestroy } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject, combineLatest } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { filter, take, takeUntil } from 'rxjs/operators';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class SummaryGridNaElectricalConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  constructor(private columnDefinitions: SummaryGridColumnDefinition, private stateService: StateService) {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$, this.stateService.currencySymbol$, this.stateService.isTopazExtendedAttributesEnabled$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([selectedEstimateId, userId]) => selectedEstimateId != null && userId != null)
      )
      .subscribe(([selectedEstimateId, userId, currencySymbol, isTopazExtendedAttributesEnabled]) => {
        this.options = createGridOptions({
          columns: this.getGridColumns(isTopazExtendedAttributesEnabled),
        });

        this.options.currencySymbol = currencySymbol;

        const gridStorageKey = `summary-grid-user-state-${userId}-estimateId-${selectedEstimateId}`;
        this.options.stateStoring.storageKey = gridStorageKey;
      });
  }

  private getGridColumns(isTopazExtendedAttributesEnabled: boolean) {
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

    if(isTopazExtendedAttributesEnabled) {
      columns.splice(7, 0, this.columnDefinitions.material, this.columnDefinitions.color, this.columnDefinitions.finish);
    }
    
    return columns;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
