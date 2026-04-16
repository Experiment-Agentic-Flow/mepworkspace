import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  inject,
  Output,
  EventEmitter,
  OnDestroy,
  input,
  ElementRef,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Router } from '@angular/router';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';
import { AllocationStatus, CostAllocation, CostAllocationSource } from '@hcworkspace/hcui/closeout/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-cost-allocation-grid',
  templateUrl: './cost-allocation-grid.component.html',
  styleUrls: ['./cost-allocation-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule],
  providers: [CostAllocationGridConfig, CostAllocationGridColumnDefinition],
})
export class CostAllocationGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  @Output() itemCountChanged = new EventEmitter<number>();
  @Output() selectedItemsChanged = new EventEmitter<CostAllocation[]>();
  costAllocations = input<CostAllocation[]>([]);

  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);
  private readonly elementRef = inject(ElementRef);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;
  private lastSelectedRowKeys: string[] = [];
  private isApplyingNavigationFilter = false;
  private isRestoringColumnWidths = false;
  private savedColumnWidths: { index: number; width: number | string }[] = [];
  private savedGridWidth: number | null = null;
  // Tolerance for floating-point comparison (0.005 allows for rounding errors in 3 decimal places)
  private readonly floatingPointTolerance = 0.005;

  gridOptions!: MEPGridOptions;

  constructor() {
    // Reactively update grid data when cost allocations change (e.g., after WBS allocation updates)
    effect(() => {
      const allocations = this.costAllocations();
      // Read estimateWbsTreeList before the guard so Angular tracks it as a dependency.
      // This ensures the effect re-runs when WBS trees load after the grid initializes.
      const trees = this.hcuiEstimatesApi.estimateWbsTreeList();
      if (!this.mepGrid?.dxGrid?.instance) {
        return;
      }
      const updatedSource = this.mapToCostAllocationSources(allocations, trees);
      this.mepGrid.dxGrid.instance.option('dataSource', updatedSource);
      this.itemCountChanged.emit(updatedSource.length);
    });
  }

  ngOnInit(): void {
    const costAllocationsSource = this.mapToCostAllocationSources(this.costAllocations());

    this.gridOptions = this.gridConfig.getGridOptions(costAllocationsSource);
    this.gridOptions.showSelectedItemsCount = true;
    this.gridOptions.showFiltersCount = true;
    this.gridOptions.showContextMenu = true;
    this.gridOptions.showSortMenuItems = true;
    this.gridOptions.onSelectionChanged = (e: DxDataGridTypes.SelectionChangedEvent<CostAllocationSource, string>) => {
      this.lastSelectedRowKeys = [...(e.selectedRowKeys || [])];

      // Emit the full selected CostAllocation objects
      const selectedIds = e.selectedRowKeys || [];
      const selectedAllocations = this.costAllocations().filter((allocation) => selectedIds.includes(allocation.id));
      this.selectedItemsChanged.emit(selectedAllocations);
    };
    this.gridOptions.onOptionChanged = (e: any) => {
      // Matches changes to column filter properties so selection is cleared when a filter is applied
      const filterChangePattern = /columns\[\d+\]\.(filterValue|filterValues|selectedFilterOperation)/;
      const widthChangePattern = /columns\[\d+\]\.(width|visibleWidth)/;

      if (widthChangePattern.test(e.fullName)) {
        this.saveColumnWidths(e.component);
      }

      if (filterChangePattern.test(e.fullName)) {
        this.saveColumnWidths(e.component);
        e.component.clearSelection();
        if (!this.isApplyingNavigationFilter && history.state?.filterByCostCategory) {
          const { filterByCostCategory: _, selectedCostItemIds: __, ...remainingState } = history.state;
          history.replaceState(remainingState, '');
        }
      }
    };
    this.gridOptions.onContentReady = (e: any) => {
      if (this.isRestoringColumnWidths) {
        this.toggleNoDataInfographic();
        return;
      }

      const visibleRowCount = e.component.totalCount();
      if (visibleRowCount > 0) {
        this.savedGridWidth = e.component.element()?.offsetWidth ?? null;
        this.saveColumnWidths(e.component);
        this.clearGridMinWidth(e.component);
      } else if (this.savedColumnWidths.length > 0) {
        this.restoreColumnWidths(e.component);
      }

      this.toggleNoDataInfographic();
    };
    this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<CostAllocationSource, string>) =>
      this.handleReadOnlyCellClick(e);
    this.itemCountChanged.emit(costAllocationsSource.length);
  }

  ngAfterViewInit(): void {
    this.applyNavigationFilter();

    this.observer = new MutationObserver(() => {
      const infographic = this.elementRef.nativeElement.querySelector('#noDataInfographic');
      if (infographic) {
        if (this.costAllocations().length === 0) {
          this.observer?.disconnect();
          setTimeout(() => this.addNoDataText(), 100);
        } else {
          infographic.style.display = 'none';
        }
      }
    });

    this.observer.observe(this.elementRef.nativeElement, {
      childList: true,
      subtree: true,
    });

    setTimeout(() => {
      if (document.getElementById('noDataInfographic')) {
        if (this.costAllocations().length === 0) {
          this.observer?.disconnect();
          this.addNoDataText();
        } else {
          this.toggleNoDataInfographic();
        }
      }
    }, 200);
  }

  private handleNavigate = (e: any) => {
    this.router.navigate([e.detail]);
  };

  getAllocationStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      Allocated: 'status-allocated',
      PartlyAllocated: 'status-partly-allocated',
      NotAllocated: 'status-not-allocated',
    };
    return statusMap[status] || '';
  }

  getAllocationStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      Allocated: this.translocoService.translate('closeoutFeature.costAllocationGrid.filters.allocated'),
      PartlyAllocated: this.translocoService.translate('closeoutFeature.costAllocationGrid.filters.partlyAllocated'),
      NotAllocated: this.translocoService.translate('closeoutFeature.costAllocationGrid.filters.notAllocated'),
    };
    return statusMap[status] || status;
  }

  private addNoDataText(): void {
    this.messageElement = document.querySelector('#noDataInfographic .infographic-message');
    if (!this.messageElement || this.messageElement.querySelector('a')) return;

    const t = (key: string) => this.translocoService.translate(`closeoutFeature.costAllocationGrid.${key}`);
    const createLink = (textKey: string, route: string) =>
      `<a class="link" href="javascript:;" onclick="this.dispatchEvent(new CustomEvent('navigate', {detail: '${route}', bubbles: true}))">${t(textKey)}</a>`;

    const message =
      `${t('noDataDescriptionPrefix')} ${createLink('links.indirectLabor', '/estimate-closeout/labor')}, ` +
      `${createLink('links.rentalEquipment', '/estimate-closeout/rental-equipment')}, ` +
      `${createLink('links.generalExpenses', '/estimate-closeout/general-expenses')}, ` +
      `${createLink('links.subContractors', '/estimate-closeout/sub-contractors')} ` +
      `${t('noDataDescriptionOr')} ${createLink('links.quotes', '/estimate-closeout/quotes')}.`;

    this.messageElement.innerHTML = message;
    this.messageElement.addEventListener('navigate', this.handleNavigate);
  }

  private toggleNoDataInfographic(): void {
    const infographic = this.elementRef.nativeElement.querySelector('#noDataInfographic');
    if (!infographic) {
      return;
    }

    infographic.style.display = this.costAllocations().length > 0 ? 'none' : '';
  }

  private saveColumnWidths(gridInstance: any): void {
    const columnCount = gridInstance.columnCount();
    const widths: { index: number; width: number | string }[] = [];

    for (let index = 0; index < columnCount; index++) {
      const column = gridInstance.columnOption(index);
      // Prefer the rendered width so we preserve "fit content" results exactly.
      const width = column?.visibleWidth ?? column?.width;
      if (width !== undefined && width !== null) {
        widths.push({ index, width });
      }
    }

    if (widths.length > 0) {
      this.savedColumnWidths = widths;
    }
  }

  private restoreColumnWidths(gridInstance: any): void {
    this.isRestoringColumnWidths = true;

    // Lock the grid element to its last non-empty width so DevExtreme cannot
    // shrink the overall widget via an inline max-width recalculation.
    if (this.savedGridWidth !== null) {
      const el = gridInstance.element();
      if (el) {
        el.style.minWidth = `${this.savedGridWidth}px`;
      }
    }

    gridInstance.beginUpdate();
    try {
      this.savedColumnWidths.forEach(({ index, width }) => {
        gridInstance.columnOption(index, 'width', width);
      });
    } finally {
      gridInstance.endUpdate();
      gridInstance.updateDimensions();
      this.isRestoringColumnWidths = false;
    }
  }

  private clearGridMinWidth(gridInstance: any): void {
    const el = gridInstance.element();
    if (el) {
      el.style.minWidth = '';
    }
  }

  private applyNavigationFilter(): void {
    const navigationState = this.router.currentNavigation()?.extras?.state || history.state;
    const filterByCostCategory = navigationState?.['filterByCostCategory'];
    const selectedCostItemIds = navigationState?.['selectedCostItemIds'] as string[] | undefined;

    if (filterByCostCategory && this.mepGrid?.dxGrid?.instance) {
      this.isApplyingNavigationFilter = true;
      setTimeout(() => {
        this.mepGrid.dxGrid.instance.columnOption('costGroupName', 'filterValue', filterByCostCategory);
        this.isApplyingNavigationFilter = false;

        if (selectedCostItemIds?.length) {
          this.autoSelectCostItems(filterByCostCategory, selectedCostItemIds);
        }
      }, 0);
    } else {
      this.mepGrid?.dxGrid?.instance?.clearFilter();
    }
  }

  refreshGridDimensions(): void {
    this.mepGrid?.dxGrid?.instance?.updateDimensions();
  }

  private autoSelectCostItems(costGroupName: string, costItemIds: string[]): void {
    const matchingIds = this.costAllocations()
      .filter((ca) => ca.costGroupName === costGroupName && costItemIds.includes(ca.costItemId))
      .map((ca) => ca.id);

    if (matchingIds.length > 0) {
      // Defer selection to allow the grid to re-render after the filter is applied
      setTimeout(() => {
        this.mepGrid.dxGrid.instance.selectRows(matchingIds, false);
      }, 0);
    }
  }

  /**
   * Handles cell clicks on read-only cells to select/deselect rows
   * Implements behavior matching the Audit Trail grid:
   * - Normal Click: if 0-1 row selected, replace selection; if 2+ rows selected, add clicked row
   * - CTRL+Click: toggle clicked row (add/remove) while keeping other selections
   * - SHIFT+Click: Select range from last selected to current
   */
  handleReadOnlyCellClick(e: DxDataGridTypes.CellClickEvent<CostAllocationSource, string>): void {
    if (e.rowIndex === undefined || e.rowType !== 'data') {
      return;
    }
    if (e.column?.type === 'selection') {
      e.event?.stopPropagation?.();
      e.event?.stopImmediatePropagation?.();
      return;
    }

    if (e.column?.type || e.event?.ctrlKey || e.event?.metaKey || e.event?.shiftKey) {
      return;
    }
    this.handleNormalCellClick(e.rowIndex, e.component, e.event);
  }

  private handleNormalCellClick(rowIndex: number, gridInstance: any, event: any): void {
    const clickedRowKey = gridInstance.getKeyByRowIndex(rowIndex);
    if (!clickedRowKey) {
      return;
    }
    event?.preventDefault?.();
    event?.stopPropagation?.();
    event?.stopImmediatePropagation?.();

    const selectedRowKeys = this.lastSelectedRowKeys.length
      ? this.lastSelectedRowKeys
      : gridInstance.getSelectedRowKeys() || [];
    const isRowSelected = selectedRowKeys.includes(clickedRowKey);

    if (isRowSelected) {
      gridInstance.deselectRows([clickedRowKey]);
    } else if (selectedRowKeys.length <= 1) {
      gridInstance.selectRows([clickedRowKey], false);
    } else {
      gridInstance.selectRows([clickedRowKey], true);
    }
  }

  /**
   * Maps CostAllocation domain objects to CostAllocationSource grid view models,
   * computing the allocation status for each WBS category from the actual percentages.
   */
  private mapToCostAllocationSources(
    allocations: CostAllocation[],
    trees = this.hcuiEstimatesApi.estimateWbsTreeList()
  ): CostAllocationSource[] {
    const treeFieldMap = (trees || []).map((tree) => ({
      id: tree.id,
      fieldName: this.getWbsDataFieldName(tree.name),
    }));

    return allocations.map((allocation) => {
      const source: Record<string, any> = {
        id: allocation.id,
        description: allocation.description,
        costGroupName: allocation.costGroupName,
        cost: allocation.cost,
      };

      const percentageByCategory = new Map<string, number>();
      (allocation.wbsCostAllocations || []).forEach((wbs) => {
        const current = percentageByCategory.get(wbs.categoryId) || 0;
        percentageByCategory.set(wbs.categoryId, current + (wbs.allocatedPercentage || 0));
      });

      // Derive allocation status per WBS tree
      treeFieldMap.forEach(({ id, fieldName }) => {
        const totalPercentage = percentageByCategory.get(id) || 0;
        source[fieldName] = this.getAllocationStatusFromPercentage(totalPercentage);
      });

      return source as CostAllocationSource;
    });
  }

  private getWbsDataFieldName(treeName: string): string {
    return treeName === 'Work Breakdown' ? 'workBreakdown1' : treeName.charAt(0).toLowerCase() + treeName.slice(1);
  }

  private getAllocationStatusFromPercentage(percentage: number): AllocationStatus {
    if (Math.abs(percentage - 100) <= this.floatingPointTolerance) return AllocationStatus.Allocated;
    if (percentage > this.floatingPointTolerance && percentage < 100 - this.floatingPointTolerance)
      return AllocationStatus.PartlyAllocated;
    return AllocationStatus.NotAllocated;
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();

    if (this.messageElement) {
      this.messageElement.removeEventListener('navigate', this.handleNavigate);
      this.messageElement.innerHTML = '';
    }
  }
}
