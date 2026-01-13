import { Component, OnInit, AfterViewInit, ViewChild, inject, TemplateRef, ViewContainerRef, HostListener } from '@angular/core';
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
export class CostAllocationGridComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;

  private readonly gridConfig = inject(CostAllocationGridConfig);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  gridOptions: MEPGridOptions;

  ngOnInit(): void {
    const mockData: CostAllocationItem[] = this.generateMockData();
    this.gridOptions = this.gridConfig.getGridOptions(mockData);
    this.gridOptions.stateStoring.storageKey = `cost-allocation-grid-user-state-${this.authenticateApi.userId()}`;
  }

  ngAfterViewInit(): void {
    // Add links after view is fully initialized
    this.addNoDataText();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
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

  private addNoDataText(): void {
    const dataSource = this.gridOptions?.dataSource;
    const isEmpty = Array.isArray(dataSource) ? dataSource.length === 0 : true;

    if (isEmpty) {
      // Retry mechanism to ensure mep-infographic is fully rendered
      let retryCount = 0;
      const maxRetries = 10;

      const tryAddLinks = () => {
        const infographic = document.getElementById('noDataInfographic');
        const messageElement = infographic?.querySelector('.infographic-message');

        if (messageElement) {
          // Check if links are already added
          if (messageElement.querySelector('a')) {
            return;
          }

          const links = [
            { text: this.translocoService.translate('closeoutFeature.costAllocationGrid.links.indirectLabor'), route: '/estimate-closeout/labor' },
            { text: this.translocoService.translate('closeoutFeature.costAllocationGrid.links.rentalEquipment'), route: '/estimate-closeout/rental-equipment' },
            { text: this.translocoService.translate('closeoutFeature.costAllocationGrid.links.generalExpenses'), route: '/estimate-closeout/general-expenses' },
            { text: this.translocoService.translate('closeoutFeature.costAllocationGrid.links.subContractors'), route: '/estimate-closeout/sub-contractors' },
          ];

          const fragment = document.createDocumentFragment();
          fragment.append(this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataDescriptionPrefix') + ' ');

          links.forEach((link, index) => {
            const anchor = document.createElement('a');
            anchor.className = 'link';
            anchor.href = 'javascript:;';
            anchor.textContent = link.text;
            anchor.onclick = () => this.router.navigate([link.route]);
            fragment.append(anchor);

            if (index < links.length - 1) {
              fragment.append(', ');
            }
          });

          fragment.append(' ' + this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataDescriptionOr') + ' ');

          const quotesLink = document.createElement('a');
          quotesLink.className = 'link';
          quotesLink.href = 'javascript:;';
          quotesLink.textContent = this.translocoService.translate('closeoutFeature.costAllocationGrid.links.quotes');
          quotesLink.onclick = () => this.router.navigate(['/estimate-closeout/quotes']);
          fragment.append(quotesLink);
          fragment.append('.');

          messageElement.innerHTML = '';
          messageElement.appendChild(fragment);
        } else if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(tryAddLinks, 50);
        }
      };

      setTimeout(tryAddLinks, 50);
    }
  }
}
