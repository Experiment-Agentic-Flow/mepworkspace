import { Injectable, inject, DestroyRef, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeName } from '../../../transloco.scope';
import { CostAllocation, WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';

@Injectable()
export class CostAllocationWbsGridColumnDefinition {
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly closeoutFacade = inject(CloseoutFacade);

  private currencySymbol = '';
  // Tolerance for floating-point comparison (0.005 allows for rounding errors in 3 decimal places)
  private readonly FLOATING_POINT_TOLERANCE = 0.005;

  constructor() {
    this.setupSubscriptions();
  }

  private setupSubscriptions(): void {
    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((symbol) => {
      this.currencySymbol = symbol;
    });
  }

  getColumns(selectedCostAllocations: Signal<CostAllocation[]>): MEPColumnOptions[] {
    const columns: MEPColumnOptions[] = [
      this.getSelectionColumn(),
      this.getTagNameColumn(),
      this.getAllocatedPercentageColumn(selectedCostAllocations),
      this.getAllocatedCostColumn(selectedCostAllocations),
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
      caption: this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.columns.breakdown`),
      allowEditing: false,
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      minWidth: 200,
    });
  }

  private getAllocatedPercentageColumn(selectedCostAllocations: Signal<CostAllocation[]>): MEPColumnOptions {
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
      width: 175,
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
        createCustomRule({
          message: this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.validationTotalExceeds100`),
          validationCallback: (options: any) => this.validateTotalAllocationPercent(options, selectedCostAllocations),
        }),
      ],
      customizeText: (cellInfo: any) => {
        if (cellInfo.value === null || cellInfo.value === undefined) {
          return this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.multipleValues`);
        }
        if (Math.abs(cellInfo.value) < this.FLOATING_POINT_TOLERANCE) {
          return '';
        }
        return cellInfo.valueText;
      },
    });
  }

  private getAllocatedCostColumn(selectedCostAllocations: Signal<CostAllocation[]>): MEPColumnOptions {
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
      width: 150,
      editorOptions: {
        format: '#0.00',
        step: 0,
        validationMessageMode: 'auto',
      },
      customizeText: (cellInfo: any) => {
        if (cellInfo.value === null || cellInfo.value === undefined) {
          return '';
        }
        if (Math.abs(cellInfo.value) < this.FLOATING_POINT_TOLERANCE) {
          return '';
        }
        return cellInfo.valueText;
      },
      validationRules: [
        createCustomRule({
          message: '',
          validationCallback: (options: any) => {
            const value = options.value;
            if (value === null || value === undefined) return true;
            const allocations = selectedCostAllocations();
            const costAmount = allocations.length === 1 ? allocations[0].cost ?? 0 : 0;
            options.rule.message = this.translocoService.translate(
              `${featureScopeName}.wbsCostAllocation.validationCostAmount`,
              { max: costAmount.toFixed(2) }
            );
            return value >= 0 && value <= costAmount;
          },
        }),
        createCustomRule({
          message: this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.validationTotalExceeds100`),
          validationCallback: (options: any) => this.validateTotalAllocationCost(options, selectedCostAllocations),
        }),
      ],
    });
  }

  private getContainsTakeoffsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'containsTakeoffs',
      caption: this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.columns.containsTakeoffs`),
      dataType: 'string',
      allowEditing: false,
      alignment: 'center',
      allowFiltering: false,
      allowSorting: false,
      allowResizing: false,
      allowReordering: false,
      width: 150,
      calculateCellValue: (rowData: any) => {
        return rowData.containsTakeoffs === true ? '✓' : '';
      },
      cssClass: 'contains-takeoffs-column',
    });
  }

  private validateTotalAllocationPercent(options: any, selectedCostAllocations: Signal<CostAllocation[]>): boolean {
    if (!selectedCostAllocations) return true;
    const selected = selectedCostAllocations();
    if (selected.length === 0) return true;

    const newPercent = options.value ?? 0;
    const tagId = options.data?.tagId;
    const categoryId = options.data?.categoryId;

    const resolved = this.resolveSelectedCostAllocations(selected);

    return !resolved.some((ca) => {
      const sumOthers = (ca.wbsCostAllocations ?? [])
        .filter((wbs: WbsCostAllocation) => wbs.categoryId === categoryId && wbs.tagId !== tagId)
        .reduce((sum: number, wbs: WbsCostAllocation) => sum + (wbs.allocatedPercentage ?? 0), 0);
      // Use tolerance to account for floating-point precision errors
      return sumOthers + newPercent > 100 + this.FLOATING_POINT_TOLERANCE;
    });
  }

  private validateTotalAllocationCost(options: any, selectedCostAllocations: Signal<CostAllocation[]>): boolean {
    if (!selectedCostAllocations) return true;
    const selected = selectedCostAllocations();
    if (selected.length !== 1) return true;

    const tagId = options.data?.tagId;
    const categoryId = options.data?.categoryId;
    const [ca] = this.resolveSelectedCostAllocations(selected);

    // Dollar-based validation: sum the other allocated dollars for the same category
    // and ensure the new dollar value doesn't exceed the allocation's total cost.
    const newValue = options.value ?? 0;

    const sumOthersCost = (ca.wbsCostAllocations ?? [])
      .filter((wbs: WbsCostAllocation) => wbs.categoryId === categoryId && wbs.tagId !== tagId)
      .reduce((sum: number, wbs: WbsCostAllocation) => sum + (wbs.allocatedCost ?? 0), 0);

    // Use tolerance to account for floating-point precision errors
    return sumOthersCost + newValue <= (ca.cost ?? 0) + this.FLOATING_POINT_TOLERANCE;
  }

  private resolveSelectedCostAllocations(selected: CostAllocation[]): CostAllocation[] {
    const costAllocationsById = new Map(
      this.closeoutFacade.costAllocations().map((allocation) => [allocation.id, allocation])
    );

    return selected.map((allocation) => costAllocationsById.get(allocation.id) ?? allocation);
  }
}
