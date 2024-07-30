import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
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
import { Observable, lastValueFrom, map, of, take } from 'rxjs';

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
  tagsList: any[];

  constructor(private typicalWbsGridConfig: TypicalWbsGridConfig, public hcuiWbsApi: HcuiWbsApi) {
    this.tagsList = <any[]>[
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639cf7',
        name: 'WorkBreakdown 1 on Phase A',
        quantity: 1,
        workBreakdownName: 'Phase A',
      },
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639c78',
        name: 'WorkBreakdown 2 on Phase A',
        quantity: 1,
        workBreakdownName: 'Phase A',
      },
    ];
    this.gridOptions = this.typicalWbsGridConfig.getGridOptions();
  }

  ngOnInit() {
    this.setGridOptions();
  }

  ngOnChanges(): void {
    this.updateDataSource();
  }

  private setGridOptions() {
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

  private updateDataSource() {
    this.getTagsList(this.selectedCategory);
    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.tagsList,
      }),
    });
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
