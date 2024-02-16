import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';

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
  wbsList: WbsReferenceData[];

  constructor(private wbsCategoryGridConfig: WbsCategoryGridConfig, private wbsFacade: WbsFacade) { }

  ngOnInit() {
    this.gridOptions = this.wbsCategoryGridConfig.getGridOptions();

    this.wbsFacade.allWbsReferenceData$.subscribe((wbsList) => {
      this.wbsList = cloneDeep(wbsList);

      this.sortList(this.wbsList);

      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.wbsList
        }),
      });
    });
  }

  sortList(list: WbsReferenceData[]) {
    list.sort((a, b) => {
      if (a.treeName === b.treeName) {
        return a.industry.localeCompare(b.industry);
      }
      return a.treeName.localeCompare(b.treeName);
    });
  }
}

