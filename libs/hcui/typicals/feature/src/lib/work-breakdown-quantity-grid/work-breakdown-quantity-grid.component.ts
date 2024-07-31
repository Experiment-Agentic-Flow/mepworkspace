import { Component, Input, OnChanges, OnInit} from '@angular/core';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { lastValueFrom, map, take } from 'rxjs';

@Component({
  selector: 'typical-wbs-grid',
  templateUrl: './work-breakdown-quantity-grid.component.html',
  styleUrls: ['./work-breakdown-quantity-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [TypicalWbsGridConfig, WorkBreakdownQuantityGridColumnDefinition],
})
export class WorkBreakdownQuantityGridComponent implements OnInit, OnChanges {
  @Input() selectedCategory: string;

  gridOptions: MEPGridOptions;
  tagsList: any[] = [];

  constructor(private typicalWbsGridConfig: TypicalWbsGridConfig, public hcuiWbsApi: HcuiWbsApi) {

    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
  }

  ngOnInit() {
    this.updateDataSource();
  }

  ngOnChanges(): void {
    this.updateDataSource();
  }

  private updateDataSource() {
    this.getTagsList(this.selectedCategory);
    if (this.gridOptions) {
      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.tagsList,
        }),
      });

      this.gridOptions.editing.mode = 'cell';
      this.gridOptions.repaintChangesOnly = true;
      this.gridOptions.scrolling.showScrollbar = 'onHover';
      this.gridOptions.scrolling.rowRenderingMode = 'virtual';
      this.gridOptions.scrolling.mode = 'virtual';
    }
  }

  private getTagsList(categoryId) {
    lastValueFrom(
      this.hcuiWbsApi.wbsNodesList$.pipe(
        take(1),
        map((nodes) => nodes.filter((node) => node.treeId === categoryId)),
        map((customerWbsNodes) => {
          let tags: { id: string; name: string; forestId: string; treeId: string; quantity: number }[] = customerWbsNodes.map((tag) => ({
            id: tag.id,
            name: tag.nodeName,
            forestId: tag.forestId,
            treeId: tag.treeId,
            quantity: 0,
          }));

          tags = tags.sort((a, b) => a.name.localeCompare(b.name));
          this.tagsList = tags;
          return tags;
        })
      )
    );
  }
}
