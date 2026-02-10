import { Injectable, inject, DestroyRef, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class CostAllocationWbsGridColumnDefinition {
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);

  private currencySymbol = '';

  constructor() {
    this.setupSubscriptions();
  }

  private setupSubscriptions(): void {
    this.hcuiEstimatesApi.currencySymbol$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((symbol) => {
        this.currencySymbol = symbol;
      });
  }

  getColumns(): MEPColumnOptions[] {
    const columns: MEPColumnOptions[] = [
      this.getBreakdownColumn(),
      this.getPercentageColumn(),
      this.getAmountColumn(),
      this.getContainsTakeoffsColumn()
    ];

    return columns;
  }

  private getBreakdownColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'breakdown',
      caption: 'Breakdown',
      allowEditing: false,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      minWidth: 200
    });
  }

  private getPercentageColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'percentage',
      caption: '%',
      dataType: 'number',
      format: {
        type: 'fixedPoint',
        precision: 2
      },
      alignment: 'right',
      allowEditing: true,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      width: 140,
      editorOptions: {
        min: 0,
        max: 100,
        step: 0.01
      }
    });
  }

  private getAmountColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'amount',
      caption: this.currencySymbol || '$',
      dataType: 'number',
      format: {
        type: 'fixedPoint',
        precision: 2
      },
      alignment: 'right',
      allowEditing: true,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      visible: false,
      width: 140
    });
  }

  private getContainsTakeoffsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'containsTakeoffs',
      caption: 'Contains Takeoffs',
      dataType: 'string',
      allowEditing: false,
      alignment: 'center',
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      width: 140,
      calculateCellValue: (rowData: any) => {
        return rowData.containsTakeoffs === true ? '✓' : '';
      },
      cssClass: 'contains-takeoffs-column'
    });
  }
}
