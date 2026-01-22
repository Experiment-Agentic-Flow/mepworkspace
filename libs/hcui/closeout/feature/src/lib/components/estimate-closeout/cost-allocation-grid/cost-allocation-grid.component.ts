import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, inject, Output, EventEmitter } from '@angular/core';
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
import { CostAllocationItem } from './models/cost-allocation.models';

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
  private observer: MutationObserver | null = null;
  private messageElement: Element | null = null;
  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);

  gridOptions: MEPGridOptions;

  ngOnInit(): void {
    const mockData: CostAllocationItem[] = this.generateMockData();
    this.gridOptions = this.gridConfig.getGridOptions(mockData);
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;

    // Add selection changed handler
    this.gridOptions.onSelectionChanged = (e) => {
      const selectedRows = e.selectedRowsData || [];
      this.selectionChanged.emit(selectedRows.length);
    };

    this.itemCountChanged.emit(mockData.length);
  }

  ngAfterViewInit(): void {
    // Apply filter from navigation state if present
    this.applyNavigationFilter();

    // Use MutationObserver to detect when infographic appears in DOM
    this.observer = new MutationObserver(() => {
      const infographic = document.getElementById('noDataInfographic');
      if (infographic) {
        this.observer?.disconnect();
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
        this.observer?.disconnect();
        this.addNoDataText();
      }
    }, 200);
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

  /* istanbul ignore next */
  private generateMockData(): CostAllocationItem[] {
    const mockData: CostAllocationItem[] = [];
    const costCategories = ['IndirectLabor', 'Overhead', 'Prelims', 'Quotes', 'SubContractor'];
    const allocationStatuses = ['Allocated', 'PartlyAllocated', 'NotAllocated', 'All'];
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

      // Add allocation status for each WBS column
      wbsTrees.forEach((tree) => {
        const dataField =
          tree.name === 'Work Breakdown' ? 'workBreakdown1' : tree.name.charAt(0).toLowerCase() + tree.name.slice(1);
        item[dataField] = allocationStatuses[i % allocationStatuses.length];
      });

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
}
