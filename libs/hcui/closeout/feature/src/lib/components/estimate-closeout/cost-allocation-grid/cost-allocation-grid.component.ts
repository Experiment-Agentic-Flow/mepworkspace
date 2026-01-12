import { Component, OnInit, ViewChild, inject, TemplateRef, ViewContainerRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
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
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule],
  providers: [CostAllocationGridConfig, CostAllocationGridColumnDefinition],
})
export class CostAllocationGridComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  @ViewChild('noDataTextTemplate') noDataTextTemplate!: TemplateRef<any>;

  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly viewContainerRef = inject(ViewContainerRef);

  gridOptions: MEPGridOptions;
  private dataSource: DataSource;

  ngOnInit(): void {
    this.initializeDataSource();
    this.gridOptions = this.gridConfig.getGridOptions(this.dataSource);
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;

    // Set up onContentReady callback for no data template
    this.gridOptions.onContentReady = (event) => {
      // Using requestAnimationFrame to ensure DOM is stable after grid dimension updates
      // This aligns with mep-grid's internal requestAnimationFrame for updateDimensions()
      requestAnimationFrame(() => {
        this.addNoDataText(event);
      });
    };
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.addNoDataText({
      component: this.mepGrid.dxGrid.instance,
    });
  }

  private addNoDataText(event: any) {
    if (!this.dataSource || this.dataSource.items().length === 0) {
      const noDataSpan = event.component.element().querySelector('.dx-datagrid-nodata');

      this.viewContainerRef.clear();
      const view = this.viewContainerRef.createEmbeddedView(this.noDataTextTemplate);

      // Append the template content to the specified element
      view.rootNodes.forEach((node) => {
        noDataSpan.appendChild(node);
      });
    }
  }

  private initializeDataSource(): void {
    // TODO: Replace with actual data service call
    const mockData: CostAllocationItem[] = this.generateMockData();

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockData,
      }),
    });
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

    return [];
  }
}
