import { Injectable, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  CostCategory,
  AllocationStatus,
  CostCategoryFilterOption,
  AllocationStatusFilterOption
} from '../models/cost-allocation.models';

@Injectable()
export class CostAllocationGridColumnDefinition {
  private readonly destroyRef = inject(DestroyRef);
  private translocoService = inject(TranslocoService);
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);

  private currencySymbol = '';
  private costCategoryFilterOptions: CostCategoryFilterOption[] = [];
  private allocationStatusFilterOptions: AllocationStatusFilterOption[] = [];

  constructor() {
    this.initializeFilterOptions();
    this.setupSubscriptions();
  }

  private initializeFilterOptions(): void {
    this.costCategoryFilterOptions = [
      { value: CostCategory.All, text: 'All' },
      { value: CostCategory.IndirectLabor, text: 'Indirect Labor' },
      { value: CostCategory.Overhead, text: 'Overhead' },
      { value: CostCategory.Prelims, text: 'Prelims' },
      { value: CostCategory.Quotes, text: 'Quotes' },
      { value: CostCategory.SubContractor, text: 'Sub-contractor' }
    ];

    this.allocationStatusFilterOptions = [
      { value: AllocationStatus.All, text: 'All' },
      { value: AllocationStatus.Allocated, text: 'Allocated' },
      { value: AllocationStatus.PartlyAllocated, text: 'Partly allocated' },
      { value: AllocationStatus.NotAllocated, text: 'Not allocated' }
    ];
  }

  private setupSubscriptions(): void {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updateTranslations();
      });

    this.hcuiEstimatesApi.currencySymbol$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((symbol) => {
        this.currencySymbol = symbol;
      });
  }

  private updateTranslations(): void {
    const scope = 'closeoutFeature';

    this.costCategoryFilterOptions = [
      { value: CostCategory.All, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.all`) },
      { value: CostCategory.IndirectLabor, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.indirectLabor`) },
      { value: CostCategory.Overhead, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.overhead`) },
      { value: CostCategory.Prelims, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.prelims`) },
      { value: CostCategory.Quotes, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.quotes`) },
      { value: CostCategory.SubContractor, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.subContractors`) }
    ];

    this.allocationStatusFilterOptions = [
      { value: AllocationStatus.All, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.all`) },
      { value: AllocationStatus.Allocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.allocated`) },
      { value: AllocationStatus.PartlyAllocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.partlyAllocated`) },
      { value: AllocationStatus.NotAllocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.notAllocated`) }
    ];
  }

  getColumns(): MEPColumnOptions[] {
    const columns: MEPColumnOptions[] = [
      this.getSelectionColumn(),
      this.getDescriptionColumn(),
      this.getCostCategoryColumn(),
      this.getCostColumn(),
      ...this.getWbsColumns()
    ];

    return columns;
  }

  private getSelectionColumn(): MEPColumnOptions {
    return {
      type: 'selection',
      width: 50,
      allowFiltering: false,
      allowSorting: false
    } as MEPColumnOptions;
  }

  private getDescriptionColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.description'),
      dataType: 'string',
      allowSorting: true,
      allowFiltering: true
    });
  }

  private getCostCategoryColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'costCategory',
      caption: this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.costCategory'),
      dataType: 'string',
      allowSorting: true,
      allowFiltering: true,
      lookup: {
        dataSource: this.costCategoryFilterOptions,
        valueExpr: 'value',
        displayExpr: 'text'
      }
    });
  }

  private getCostColumn(): MEPColumnOptions {
    const costCaption = this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.cost');
    return createColumnOptions({
      dataField: 'cost',
      caption: `${costCaption} ${this.currencySymbol}`,
      dataType: 'number',
      alignment: 'right',
      format: {
        type: 'fixedPoint',
        precision: 2
      },
      allowSorting: true,
      allowFiltering: true
    });
  }

  private getWbsColumns(): MEPColumnOptions[] {
    // Get WBS trees from estimate
    const estimateWbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList() || [];

    // Sort by translated name and create columns without custom templates
    return estimateWbsTrees
      .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)))
      .map((tree) => {
        const wbsDataField = this.getWbsDataFieldName(tree.name);
        return createColumnOptions({
          dataField: wbsDataField,
          caption: this.getTranslatedWbsTreeName(tree.name),
          dataType: 'string',
          allowSorting: true,
          allowFiltering: true,
          width: 100,
          lookup: {
            dataSource: this.allocationStatusFilterOptions,
            valueExpr: 'value',
            displayExpr: 'text'
          }
        });
      });
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsDataFieldName(defaultTreeName: string): string {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }
}
