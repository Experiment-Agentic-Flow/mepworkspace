import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [WbsTagsGridConfig, WbsTagsGridColumnDefinition],
})
export class CompanyTagsComponent {
  gridOptions: MEPGridOptions;

  constructor(private wbsTagsGridConfig: WbsTagsGridConfig) { }

  ngOnInit() {
    this.gridOptions = this.wbsTagsGridConfig.getGridOptions();
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];

    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [
          { id: '1', name: 'Tag1' },
          { id: '2', name: 'Tag2' },
        ],
      }),
    });
  }
}
