import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import * as cloneDeep from 'lodash/cloneDeep';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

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
  wbsTagsList: WbsNode[];

  constructor(private wbsTagsGridConfig: WbsTagsGridConfig,
    private wbsFacade: WbsFacade) {
    this.gridOptions = this.wbsTagsGridConfig.getGridOptions();
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];

    this.wbsFacade.tagsForCategory$.subscribe((tags) => {
      this.wbsTagsList = cloneDeep(tags.map((tag) => ({
        id: tag.id,
        name: tag.nodeName,
        forestId: tag.forestId,
        deleted: tag.deleted,
      })));
    })

    //ordine alfabetica

    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.wbsTagsList
      }),
    });
  }
}
