import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import {
  Category,
  ContentListManagementFacade,
  ContentListTreeItem,
} from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() categories: Category[];

  contentListTreeDataSource: DataSource;
  contentListTreeItems: ContentListTreeItem[] = [];
  noDataText = '';

  constructor(
    private translocoService: TranslocoService,
    private contentListManagementFacade: ContentListManagementFacade
  ) {}

  ngOnInit() {
    this.noDataText = this.translocoService.translate('listManagement.favoriteListsFoldersTree.noData');

    this.contentListManagementFacade.contentListTreeItems$.subscribe((contentListTreeItems) => {
      this.contentListTreeItems = contentListTreeItems;
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.contentListTreeItems,
        }),
      });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListManagementFacade.categoriesUpdated(changes.categories.currentValue);
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }
}
