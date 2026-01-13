import { Component, OnInit, ViewChild, AfterViewInit, inject, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Router } from '@angular/router';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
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
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule
  ],
  providers: [
    CostAllocationGridConfig,
    CostAllocationGridColumnDefinition
  ]
})
export class CostAllocationGridComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  @Output() itemCountChanged = new EventEmitter<number>();
  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  gridOptions: MEPGridOptions;
  private dataSource: DataSource;

  ngOnInit(): void {
    this.initializeDataSource();
    this.gridOptions = this.gridConfig.getGridOptions(this.dataSource);
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;
  }

  private initializeDataSource(): void {
    // TODO: Replace with actual data service call
    const mockData: CostAllocationItem[] = this.generateMockData();

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockData
      }),
      onLoaded: (data) => {
        const count = Array.isArray(data) ? data.length : (data as any)?.data?.length ?? 0;
        this.itemCountChanged.emit(count);
      }
    });

    this.itemCountChanged.emit(mockData.length);
  }

  ngAfterViewInit(): void {
    // Add links after view is fully initialized
    this.addNoDataText();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.addNoDataText();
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
      'Permits and licenses'
    ];

    // Get WBS trees to generate appropriate columns
    const wbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList() || [];

    for (let i = 0; i < 100; i++) {
      const item: CostAllocationItem = {
        id: `cost-${i + 1}`,
        description: descriptions[i % descriptions.length] + ` - Item ${i + 1}`,
        costCategory: costCategories[i % costCategories.length],
        cost: Math.round((Math.random() * 50000 + 1000) * 100) / 100
      };

      // Add allocation status for each WBS column
      wbsTrees.forEach((tree) => {
        const dataField = tree.name === 'Work Breakdown'
          ? 'workBreakdown1'
          : tree.name.charAt(0).toLowerCase() + tree.name.slice(1);
        item[dataField] = allocationStatuses[i % allocationStatuses.length];
      });

      mockData.push(item);
    }

    return [];

    return mockData;
  }

  private addNoDataText(): void {
    const messageElement = document.querySelector('#noDataInfographic .infographic-message');
    if (!messageElement || messageElement.querySelector('a')) return;

    const t = (key: string) => this.translocoService.translate(`closeoutFeature.costAllocationGrid.${key}`);
    const createLink = (textKey: string, route: string) =>
      `<a class="link" href="javascript:;" onclick="this.dispatchEvent(new CustomEvent('navigate', {detail: '${route}', bubbles: true}))">${t(textKey)}</a>`;

    const message = `${t('noDataDescriptionPrefix')} ${createLink('links.indirectLabor', '/estimate-closeout/labor')}, ` +
      `${createLink('links.rentalEquipment', '/estimate-closeout/rental-equipment')}, ` +
      `${createLink('links.generalExpenses', '/estimate-closeout/general-expenses')}, ` +
      `${createLink('links.subContractors', '/estimate-closeout/sub-contractors')} ` +
      `${t('noDataDescriptionOr')} ${createLink('links.quotes', '/estimate-closeout/quotes')}.`;

    messageElement.innerHTML = message;
    messageElement.addEventListener('navigate', (e: any) => this.router.navigate([e.detail]));
  }
}
