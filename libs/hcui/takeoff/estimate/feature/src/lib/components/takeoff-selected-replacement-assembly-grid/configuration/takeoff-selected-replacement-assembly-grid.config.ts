import { Injectable, OnDestroy, inject } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './takeoff-selected-replacement-assembly-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { Subject, takeUntil } from 'rxjs';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffSelectedReplacementAssemblyGridConfig implements OnDestroy {
  options: MEPGridOptions;
  private readonly destroy$ = new Subject<void>();
  
  private columnDefinitions = inject(TakeoffSelectedReplacementAssemblyGridColumnDefinition);
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);

  constructor() {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      editing: { allowUpdating: false },
    });
    
    this.hcuiEstimatesApi.currencySymbol$
      .pipe(takeUntil(this.destroy$))
      .subscribe((symbol) => {
        this.options.currencySymbol = symbol;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.assemblyDescription,
      this.columnDefinitions.takeoffType,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
    ];
  }
}