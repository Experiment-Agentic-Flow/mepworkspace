import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() categories: string[];

  contentListTreeDataSource: DataSource;
  noDataText = '';
  selectedContentList: ContentList;

  constructor(private translocoService: TranslocoService, private contentListsFacade: ContentListsFacade) {}

  ngOnInit() {
    this.noDataText = this.translocoService.translate('listManagement.contentListsTree.noData');

    this.contentListsFacade.contentLists$.subscribe((contentLists) => {
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: contentLists,
        }),
      });
    });

    this.contentListsFacade.selectedContentList$.subscribe((selectedContentList) => {
      this.selectedContentList = selectedContentList;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListsFacade.categoriesUpdated(changes.categories.currentValue);
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedContentList?.id) {
      this.contentListsFacade.selectedContentListUpdated(selectedRowData[0]);
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }
}
