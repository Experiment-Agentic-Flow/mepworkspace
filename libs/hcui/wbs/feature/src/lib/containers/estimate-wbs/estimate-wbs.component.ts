import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateWbsCategoryGridConfig } from './configuration/estimate-wbs-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsCategoryGridComponent],
  providers: [EstimateWbsCategoryGridConfig, WbsGridColumnDefinition]
})
export class EstimateWbsComponent {
  gridOptions: MEPGridOptions;
  mockWbsList: { id: string; name: string; treeName: string; forestId:string; industry: DiscriminatorIndustry }[] = [{
    id: '1',
    name: 'WBS 1',
    treeName: 'WBS 1',
    forestId: '1',
    industry: DiscriminatorIndustry.Electrical
  }, {
    id: '2',
    name: 'WBS 2',
    treeName: 'WBS 2',
    forestId: '2',
    industry: DiscriminatorIndustry.Mechanical
  }];

  constructor(private estimateWbsCategoryGridConfig: EstimateWbsCategoryGridConfig) {
    this.gridOptions = this.estimateWbsCategoryGridConfig.getGridOptions();

    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.mockWbsList
      }),
    });
  }

  openSelectedCategory(wbsCategory: { id: string; name: string; treeName: string; forestId: string }) {
    // this will be implemented as part of HON-25874 ticket
    console.log('Opening category:', wbsCategory);
  }
}
