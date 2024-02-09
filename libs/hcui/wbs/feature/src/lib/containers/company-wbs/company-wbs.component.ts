import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoModule } from '@ngneat/transloco';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-company-wbs',
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule, WbsCategoryGridComponent],
  providers: [WbsCategoryGridConfig, WbsGridColumnDefinition],
})
export class CompanyWbsComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(private wbsCategoryGridConfig: WbsCategoryGridConfig) {}
  ngOnInit(): void {
    this.gridOptions = this.wbsCategoryGridConfig.gridOptions;
    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [
          { id: '1', name: 'WBS1', industry: 'Electrical' },
          { id: '2', name: 'WBS2', industry: 'Electrical' },
        ],
      }),
    });
  }
}
