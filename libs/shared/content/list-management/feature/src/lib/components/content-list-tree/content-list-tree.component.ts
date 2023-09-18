import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() categories: string[];

  contentListTreeDataSource: DataSource;
  noDataText = '';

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
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListsFacade.categoriesUpdated(changes.categories.currentValue);
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }
}
