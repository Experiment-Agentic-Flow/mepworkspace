import { Component, OnInit, AfterViewInit, ViewChild, inject, Output, EventEmitter, OnDestroy, input } from '@angular/core';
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
import { AllocationStatus, CostAllocation, CostAllocationSource } from '@hcworkspace/hcui/closeout/model';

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
  costAllocations = input<CostAllocation[]>([]);

  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;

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
    this.gridOptions.onSelectionChanged = (e: any) => {
      const selectedCount = e.selectedRowKeys?.length || 0;
      this.selectionChanged.emit(selectedCount);
    };
    this.itemCountChanged.emit(costAllocationsSource.length);
    this.gridOptions.onContentReady = (e: any) => {
      setTimeout(() => {
        this.updateFilterCount();
      }, 0);
    };
  }

  ngAfterViewInit(): void {
    // Apply filter from navigation state if present
    this.applyNavigationFilter();

    // Use MutationObserver to detect when infographic appears in DOM
    this.observer = new MutationObserver(() => {
      const infographic = document.getElementById('noDataInfographic');
      if (infographic) {
        this.observer.disconnect();
        setTimeout(() => this.addNoDataText(), 100);
      }
    });

    // Observe the document for changes
    this.observer.observe(document.body, {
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
        this.mepGrid.dxGrid.instance.columnOption('costGroupName', 'filterValue', filterByCostCategory);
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
      const hasFilterValue = column.filterValue !== null && column.filterValue !== undefined && column.filterValue !== '';
      const hasFilterValues = Array.isArray(column.filterValues) && column.filterValues.length > 0;
      return hasFilterValue || hasFilterValues;
    }).length;

    this.filterCountChanged.emit(activeFiltersCount);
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
