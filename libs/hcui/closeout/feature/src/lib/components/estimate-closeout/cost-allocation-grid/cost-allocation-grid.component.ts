import { Component, OnInit, ViewChild, inject, TemplateRef, ViewContainerRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import * as $ from 'jquery';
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

  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  gridOptions: MEPGridOptions;
  private dataSource: DataSource;

  ngOnInit(): void {
    this.initializeDataSource();
    this.gridOptions = this.gridConfig.getGridOptions(this.dataSource);
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.addNoDataText({
      component: this.mepGrid.dxGrid.instance,
    });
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

  private onContentReady(event: any): void {
    this.addNoDataText(event);
  }

  private addNoDataText(event: any): void {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0 && (!this.dataSource || this.dataSource.items().length === 0)) {
      const replaceNoDataSpan = document.createElement('div');
      replaceNoDataSpan.className = 'nodatatext-content';

      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataTitle');
      replaceNoDataSpan.append(title);

      const description = document.createElement('p');
      description.className = 'description';
      description.append(
        `${this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataDescriptionPrefix')} `
      );

      const indirectLaborLink = document.createElement('a');
      indirectLaborLink.className = 'link';
      indirectLaborLink.style.cursor = 'pointer';
      indirectLaborLink.href = 'javascript:;';
      indirectLaborLink.textContent = this.translocoService.translate(
        'closeoutFeature.costAllocationGrid.links.indirectLabor'
      );
      indirectLaborLink.onclick = () => {
        this.router.navigate(['/estimate-closeout/labor']);
      };
      description.append(indirectLaborLink);
      description.append(', ');

      const rentalEquipmentLink = document.createElement('a');
      rentalEquipmentLink.className = 'link';
      rentalEquipmentLink.style.cursor = 'pointer';
      rentalEquipmentLink.href = 'javascript:;';
      rentalEquipmentLink.textContent = this.translocoService.translate(
        'closeoutFeature.costAllocationGrid.links.rentalEquipment'
      );
      rentalEquipmentLink.onclick = () => {
        this.router.navigate(['/estimate-closeout/rental-equipment']);
      };
      description.append(rentalEquipmentLink);
      description.append(', ');

      const generalExpensesLink = document.createElement('a');
      generalExpensesLink.className = 'link';
      generalExpensesLink.style.cursor = 'pointer';
      generalExpensesLink.href = 'javascript:;';
      generalExpensesLink.textContent = this.translocoService.translate(
        'closeoutFeature.costAllocationGrid.links.generalExpenses'
      );
      generalExpensesLink.onclick = () => {
        this.router.navigate(['/estimate-closeout/general-expenses']);
      };
      description.append(generalExpensesLink);
      description.append(', ');

      const subContractorsLink = document.createElement('a');
      subContractorsLink.className = 'link';
      subContractorsLink.style.cursor = 'pointer';
      subContractorsLink.href = 'javascript:;';
      subContractorsLink.textContent = this.translocoService.translate(
        'closeoutFeature.costAllocationGrid.links.subContractors'
      );
      subContractorsLink.onclick = () => {
        this.router.navigate(['/estimate-closeout/sub-contractors']);
      };
      description.append(subContractorsLink);
      description.append(
        ` ${this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataDescriptionOr')} `
      );

      const quotesLink = document.createElement('a');
      quotesLink.className = 'link';
      quotesLink.style.cursor = 'pointer';
      quotesLink.href = 'javascript:;';
      quotesLink.textContent = this.translocoService.translate('closeoutFeature.costAllocationGrid.links.quotes');
      quotesLink.onclick = () => {
        this.router.navigate(['/estimate-closeout/quotes']);
      };
      description.append(quotesLink);
      description.append('.');

      replaceNoDataSpan.append(description);
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }
}
