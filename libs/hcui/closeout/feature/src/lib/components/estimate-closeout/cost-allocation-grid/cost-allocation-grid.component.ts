import { Component, OnInit, ViewChild, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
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
export class CostAllocationGridComponent implements OnInit {
  wbsColumns = input<string[]>([]);

  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;

  gridOptions: MEPGridOptions;
  dataSource: DataSource;

  constructor(private gridConfig: CostAllocationGridConfig) {}

  ngOnInit(): void {
    this.initializeDataSource();
    this.gridOptions = this.gridConfig.getGridOptions(this.wbsColumns(), this.dataSource);
  }

  private initializeDataSource(): void {
    // TODO: Replace with actual data service call
    const mockData: CostAllocationItem[] = this.generateMockData();

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockData
      })
    });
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
      'Permits and licenses'
    ];

    for (let i = 0; i < 100; i++) {
      const item: CostAllocationItem = {
        id: `cost-${i + 1}`,
        description: descriptions[i % descriptions.length] + ` - Item ${i + 1}`,
        costCategory: costCategories[i % costCategories.length],
        cost: Math.round((Math.random() * 50000 + 1000) * 100) / 100
      };

      // Add random allocation status for WBS columns
      this.wbsColumns().forEach((wbsName) => {
        const fieldName = wbsName.toLowerCase();
        const random = Math.random();

        if (random > 0.6) {
          item[fieldName] = 'Allocated';
        } else if (random > 0.3) {
          item[fieldName] = 'PartlyAllocated';
        } else {
          item[fieldName] = 'NotAllocated';
        }
      });

      mockData.push(item);
    }

    return mockData;
  }
}
