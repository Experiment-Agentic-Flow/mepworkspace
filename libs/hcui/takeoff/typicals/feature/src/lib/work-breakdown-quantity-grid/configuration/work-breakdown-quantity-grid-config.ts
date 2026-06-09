import { Injectable, OnDestroy } from '@angular/core';
import { createEditingOptions, createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WorkBreakdownQuantityGridColumnDefinition } from './work-breakdown-quantity-grid-column-definition';
import { Subject } from 'rxjs';

@Injectable()
export class TypicalWbsGridConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();
  constructor(
    private columnDefinitions: WorkBreakdownQuantityGridColumnDefinition,
  ) {
      this.options = createGridOptions({
        columns: this.getGridColumns(),
        editing: createEditingOptions({ mode: 'cell' }),
      });
  }

  getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const columns = [
      this.columnDefinitions.name,
      this.columnDefinitions.quantity,
    ];

    return columns;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
