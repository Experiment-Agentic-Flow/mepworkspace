import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  inject,
  Output,
  EventEmitter,
  OnDestroy,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Router, ActivatedRoute } from '@angular/router';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';
import { CostAllocationItem } from '@hcworkspace/hcui/closeout/model';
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
  @Output() selectionChanged = new EventEmitter<number>();
  @Output() filterCountChanged = new EventEmitter<number>();
  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);
  private readonly elementRef = inject(ElementRef);
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;
  private lastSelectedRowKeys: string[] = [];

  gridOptions: MEPGridOptions;

  ngOnInit(): void {
    const mockData: CostAllocationItem[] = this.generateMockData();
    this.gridOptions = this.gridConfig.getGridOptions(mockData);
    this.gridOptions.showSelectedItemsCount = true;
    this.gridOptions.showFiltersCount = true;
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;
    this.gridOptions.onSelectionChanged = (e: DxDataGridTypes.SelectionChangedEvent<CostAllocationItem, string>) => {
      this.lastSelectedRowKeys = [...(e.selectedRowKeys || [])];
      const selectedCount = e.selectedRowKeys?.length || 0;
      this.selectionChanged.emit(selectedCount);
    };
    this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<CostAllocationItem, string>) => this.handleReadOnlyCellClick(e);
    this.gridOptions.onContentReady = (e: DxDataGridTypes.ContentReadyEvent<CostAllocationItem, string>) => {
      setTimeout(() => {
        this.updateFilterCount();
      }, 0);
    };
    this.itemCountChanged.emit(mockData.length);
  }

  ngAfterViewInit(): void {
    // Apply filter from navigation state if present
    this.applyNavigationFilter();

    // Use MutationObserver to detect when infographic appears in DOM
    this.observer = new MutationObserver(() => {
      // Using document.getElementById because #noDataInfographic is rendered
      // by DevExtreme inside the grid, outside the component's direct DOM subtree
      const infographic = document.getElementById('noDataInfographic');
      if (infographic) {
        this.observer.disconnect();
        setTimeout(() => this.addNoDataText(), 100);
      }
    });

    // Observe the document for changes
    this.observer.observe(this.elementRef.nativeElement, {
      childList: true,
      subtree: true,
    });

    // Fallback: try immediately in case it's already there
    setTimeout(() => {
      if (document.getElementById('noDataInfographic')) {
        this.observer.disconnect();
        this.addNoDataText();
      }
    }, 200);
  }

  /* istanbul ignore next */
  private generateMockData(): CostAllocationItem[] {
    const mockData: CostAllocationItem[] = [];
    const costCategories = ['IndirectLabor', 'Overhead', 'Prelims', 'Quotes', 'SubContractor'];
    const descriptions = [
      'Labor costs - General',
      'Equipment rental',
      'Material delivery',
      'Site supervision',
      'Safety equipment',
      'Temporary facilities',
      'Scaffolding',
      'Crane services',
      'Electrical work',
      'Plumbing installation',
      'HVAC system',
      'Fire protection',
      'Steel fabrication',
      'Concrete work',
      'Finishing materials',
      'Project management',
      'Quality control',
      'Testing services',
      'Inspection fees',
      'Permits and licenses',
    ];

    // Get WBS trees to generate appropriate columns
    const wbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList() || [];

    for (let i = 0; i < 100; i++) {
      const item: CostAllocationItem = {
        id: `cost-${i + 1}`,
        description: descriptions[i % descriptions.length] + ` - Item ${i + 1}`,
        costCategory: costCategories[i % costCategories.length],
        cost: Math.round((Math.random() * 50000 + 1000) * 100) / 100,
      };

      // Generate realistic allocation patterns:
      // ~30% fully allocated, ~30% not allocated, ~40% partly allocated
      const rand = Math.random();

      if (rand < 0.3) {
        // Fully allocated - all WBS columns are "Allocated"
        wbsTrees.forEach((tree) => {
          const dataField =
            tree.name === 'Work Breakdown' ? 'workBreakdown1' : tree.name.charAt(0).toLowerCase() + tree.name.slice(1);
          item[dataField] = 'Allocated';
        });
      } else if (rand < 0.6) {
        // Not allocated - all WBS columns are "NotAllocated"
        wbsTrees.forEach((tree) => {
          const dataField =
            tree.name === 'Work Breakdown' ? 'workBreakdown1' : tree.name.charAt(0).toLowerCase() + tree.name.slice(1);
          item[dataField] = 'NotAllocated';
        });
      } else {
        // Partly allocated - mix of statuses across WBS columns
        wbsTrees.forEach((tree) => {
          const dataField =
            tree.name === 'Work Breakdown' ? 'workBreakdown1' : tree.name.charAt(0).toLowerCase() + tree.name.slice(1);

          const statusRand = Math.random();
          if (statusRand < 0.4) {
            item[dataField] = 'Allocated';
          } else if (statusRand < 0.7) {
            item[dataField] = 'PartlyAllocated';
          } else {
            item[dataField] = 'NotAllocated';
          }
        });
      }

      mockData.push(item);
    }

    // Check if URL query parameter 'mode=empty' for testing empty state
    const queryParams = this.route.snapshot.queryParams;
    const isEmptyMode = queryParams['mode'] === 'empty';

    return isEmptyMode ? [] : mockData;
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
    const navigationState = this.router.getCurrentNavigation()?.extras?.state || history.state;
    const filterByCostCategory = navigationState?.['filterByCostCategory'];

    if (filterByCostCategory && this.mepGrid?.dxGrid?.instance) {
      setTimeout(() => {
        this.mepGrid.dxGrid.instance.columnOption('costCategory', 'filterValue', filterByCostCategory);
      }, 0);
    } else {
      this.mepGrid?.dxGrid?.instance?.clearFilter();
    }
  }

  private updateFilterCount(): void {
    if (!this.mepGrid?.dxGrid?.instance) return;

    const visibleColumns = this.mepGrid.dxGrid.instance.getVisibleColumns();
    if (!visibleColumns?.length) {
      this.filterCountChanged.emit(0);
      return;
    }

    const activeFiltersCount = visibleColumns.filter((column) => {
      const hasFilterValue =
        column.filterValue !== null && column.filterValue !== undefined && column.filterValue !== '';
      const hasFilterValues = Array.isArray(column.filterValues) && column.filterValues.length > 0;
      return hasFilterValue || hasFilterValues;
    }).length;

    this.filterCountChanged.emit(activeFiltersCount);
  }

  /**
   * Handles cell clicks on read-only cells to select/deselect rows
   * Implements behavior matching the Audit Trail grid:
   * - Normal Click: if 0-1 row selected, replace selection; if 2+ rows selected, add clicked row
   * - CTRL+Click: toggle clicked row (add/remove) while keeping other selections
   * - SHIFT+Click: Select range from last selected to current
   */
  handleReadOnlyCellClick(e: DxDataGridTypes.CellClickEvent<CostAllocationItem, string>): void {
    if (e.rowIndex === undefined || e.rowType !== 'data') {
      return;
    }
    if (e.column?.type === 'selection') {
      this.handleSelectionColumnClick(e.rowIndex, e.component);
      return;
    }
    // Skip all other command columns (adaptive, buttons, detailExpand, etc.) — they have 'type' set
    if (e.column?.type || e.event?.ctrlKey || e.event?.metaKey || e.event?.shiftKey) {
      return;
    }
    this.handleNormalCellClick(e.rowIndex, e.component, e.event);
  }

  private handleSelectionColumnClick(rowIndex: number, gridInstance: any): void {
    const clickedRowKey = gridInstance.getKeyByRowIndex(rowIndex);
    if (!clickedRowKey) {
      return;
    }
    const selectedRowKeys = this.lastSelectedRowKeys.length
      ? this.lastSelectedRowKeys
      : gridInstance.getSelectedRowKeys() || [];
    if (selectedRowKeys.includes(clickedRowKey)) {
      gridInstance.deselectRows([clickedRowKey]);
    } else {
      gridInstance.selectRows([clickedRowKey], true);
    }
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
    // Clean up observer
    this.observer?.disconnect();

    // Clean up event listener and restore original message
    if (this.messageElement) {
      this.messageElement.removeEventListener('navigate', this.handleNavigate);
      this.messageElement.innerHTML = '';
    }
  }
}
