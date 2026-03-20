import { Injectable, inject, DestroyRef, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, createCustomRule, createRangeRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class CostAllocationWbsGridColumnDefinition {
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);

  private currencySymbol = '';
  costAmount = 0;

  setCostAmount(amount: number): void {
    this.costAmount = amount;
  }

  constructor() {
    this.setupSubscriptions();
  }

  private setupSubscriptions(): void {
    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((symbol) => {
      this.currencySymbol = symbol;
    });
  }

  getColumns(): MEPColumnOptions[] {
    const columns: MEPColumnOptions[] = [
      this.getSelectionColumn(),
      this.getTagNameColumn(),
      this.getAllocatedPercentageColumn(),
      this.getAllocatedCostColumn(),
      this.getContainsTakeoffsColumn(),
    ];

    return columns;
  }

  private getSelectionColumn(): MEPColumnOptions {
    return {
      type: 'selection',
      width: 40,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
    } as MEPColumnOptions;
  }

  private getTagNameColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'tagName',
      caption: 'Breakdown', //todo: translation
      allowEditing: false,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      minWidth: 200,
    });
  }

  private getAllocatedPercentageColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'allocatedPercentage',
      caption: '%',
      dataType: 'number',
      format: {
        type: 'fixedPoint',
        precision: 3,
      },
      alignment: 'right',
      allowEditing: true,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      width: 140,
      editorOptions: {
        format: '#0.000',
        step: 0,
        validationMessageMode: 'auto',
      },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 100.0,
          message: this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.validationPercent`),
        }),
      ],
      customizeText: (cellInfo: any) => {
        if (cellInfo.value === null || cellInfo.value === undefined) {
          return this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.multipleValues`);
        }
        return cellInfo.valueText;
      },
    });
  }

  private getAllocatedCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'allocatedCost',
      caption: this.currencySymbol || '$',
      dataType: 'number',
      format: {
        type: 'fixedPoint',
        precision: 2,
      },
      alignment: 'right',
      allowEditing: true,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      visible: true,
      width: 140,
      editorOptions: {
        format: '#0.00',
        step: 0,
        validationMessageMode: 'auto',
      },
      validationRules: [
        createCustomRule({
          message: '',
          validationCallback: (options: any) => {
            const value = options.value;
            if (value === null || value === undefined) return true;
            const max = this.costAmount;
            options.rule.message = this.translocoService.translate(
              `${featureScopeName}.wbsCostAllocation.validationCostAmount`,
              { max: max.toFixed(2) }
            );
            return value >= 0 && value <= max;
          },
        }),
      ],
    });
  }

  private getContainsTakeoffsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'containsTakeoffs',
      caption: 'Contains Takeoffs', //todo: translation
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
      cssClass: 'contains-takeoffs-column',
    });
  }
}
