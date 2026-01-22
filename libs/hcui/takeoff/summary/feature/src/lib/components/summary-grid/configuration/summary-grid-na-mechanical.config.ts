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
    combineLatest([
      this.stateService.selectedEstimateId$,
      this.stateService.userId$,
      this.stateService.currencySymbol$
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([selectedEstimateId, userId]) => selectedEstimateId != null && userId != null)
      )
      .subscribe(([selectedEstimateId, userId, currencySymbol]) => {
        this.options = createGridOptions({
          columns: this.getGridColumns(),
        });

        this.options.currencySymbol = currencySymbol;

        const gridStorageKey = `summary-grid-user-state-${userId}-estimateId-${selectedEstimateId}`;
        this.options.stateStoring.storageKey = gridStorageKey;
      });
  }

  private getGridColumns() {
    const columns = [
      this.columnDefinitions.isDesignation,
      this.columnDefinitions.itemId,
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.drawing,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.material,
      this.columnDefinitions.color,
      this.columnDefinitions.finish,
      this.columnDefinitions.supplier,
      this.columnDefinitions.quotes,
      this.columnDefinitions.quantityCountLength,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.priceTotal,
      this.columnDefinitions.laborTotal,
      this.columnDefinitions.priceCode,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
    ];

    return columns;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
