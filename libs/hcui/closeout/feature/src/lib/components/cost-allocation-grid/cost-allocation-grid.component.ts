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
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;
  private lastSelectedRowKeys: string[] = [];

  gridOptions: MEPGridOptions;

  ngOnInit(): void {
    const costAllocationsSource: CostAllocationSource[] = this.costAllocations().map(allocation => ({
      id: allocation.id,
      description: allocation.description,
      costGroupName: allocation.costGroupName,
      cost: allocation.cost,
      workBreakdown1: AllocationStatus.NotAllocated,
      workBreakdown2: AllocationStatus.NotAllocated,
      workBreakdown3: AllocationStatus.NotAllocated,
      workBreakdown4: AllocationStatus.NotAllocated,
      workBreakdown5: AllocationStatus.NotAllocated,
      workBreakdown6: AllocationStatus.NotAllocated,
    } as CostAllocationSource));

    this.gridOptions = this.gridConfig.getGridOptions(costAllocationsSource);
    this.gridOptions.showSelectedItemsCount = true;
    this.gridOptions.showFiltersCount = true;
    this.gridOptions.showContextMenu = true;
    this.gridOptions.showSortMenuItems = true;
    this.gridOptions.onSelectionChanged = (e: DxDataGridTypes.SelectionChangedEvent<CostAllocationSource, string>) => {
      this.lastSelectedRowKeys = [...(e.selectedRowKeys || [])];

      // Emit the full selected CostAllocation objects
      const selectedIds = e.selectedRowKeys || [];
      const selectedAllocations = this.costAllocations().filter(allocation =>
        selectedIds.includes(allocation.id)
      );
      this.selectedItemsChanged.emit(selectedAllocations);
    };
    this.gridOptions.onOptionChanged = (e: any) => {
      const filterChangePattern = /columns\[\d+\]\.(filterValue|filterValues|selectedFilterOperation)/;
      if (filterChangePattern.test(e.fullName)) {
        e.component.clearSelection();
      }
    };
    this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<CostAllocationSource, string>) => this.handleReadOnlyCellClick(e);
    this.itemCountChanged.emit(costAllocationsSource.length);
  }

  ngAfterViewInit(): void {
    this.applyNavigationFilter();

    this.observer = new MutationObserver(() => {
      const infographic = this.elementRef.nativeElement.querySelector('#noDataInfographic');
      if (infographic) {
        this.observer.disconnect();
        setTimeout(() => this.addNoDataText(), 100);
      }
    });

    this.observer.observe(this.elementRef.nativeElement, {
      childList: true,
      subtree: true,
    });

    setTimeout(() => {
      if (document.getElementById('noDataInfographic')) {
        this.observer.disconnect();
        this.addNoDataText();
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

  private applyNavigationFilter(): void {
    const navigationState = this.router.currentNavigation()?.extras?.state || history.state;
    const filterByCostCategory = navigationState?.['filterByCostCategory'];
    const selectedCostItemIds = navigationState?.['selectedCostItemIds'] as string[] | undefined;

    if (filterByCostCategory && this.mepGrid?.dxGrid?.instance) {
      setTimeout(() => {
        this.mepGrid.dxGrid.instance.columnOption('costGroupName', 'filterValue', filterByCostCategory);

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
      .filter(ca => ca.costGroupName === costGroupName && costItemIds.includes(ca.costItemId))
      .map(ca => ca.id);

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

  ngOnDestroy(): void {
    this.observer?.disconnect();

    if (this.messageElement) {
      this.messageElement.removeEventListener('navigate', this.handleNavigate);
      this.messageElement.innerHTML = '';
    }
  }
}
