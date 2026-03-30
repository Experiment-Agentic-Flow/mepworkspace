import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { ItemPreviewGridConfig } from './configuration/item-preview-grid.config';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-item-preview-grid',
  templateUrl: './item-preview-grid.component.html',
  styleUrls: ['./item-preview-grid.component.scss'],
  providers: [ItemPreviewGridConfig],
  imports: [CommonModule, SharedUserInterfaceMepGridModule, TranslocoModule],
  standalone: true,
})
export class ItemPreviewGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: ItemPreviewGridConfig,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    const dataSource = new DataSource({
      store: new ArrayStore({
        data: [],
        key: 'id',
      }),
    });

    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = dataSource;

    this.setupGridOptions();
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.showColumnHeaderTooltips = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultAddToolbarItem,
      },
    ];
  }
}
