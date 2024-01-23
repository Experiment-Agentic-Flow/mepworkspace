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
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.stateService.currencySymbol$.pipe(take(1)).subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([selectedEstimateId, userId]) => selectedEstimateId != null && userId != null)
      )
      .subscribe(([selectedEstimateId, userId]) => {
        const gridStorageKey = `summary-grid-user-state-${userId}-estimateId-${selectedEstimateId}`;
        this.options.stateStoring.storageKey = gridStorageKey;
      });
  }

  private getGridColumns() {
    return [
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
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
