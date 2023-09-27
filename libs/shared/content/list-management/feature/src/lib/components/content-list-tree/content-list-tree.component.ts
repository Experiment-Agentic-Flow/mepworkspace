import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import {
  MEPToolbarItem,
  createToolbarItem,
  defaultAddToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { DxTreeListComponent } from 'devextreme-angular/ui/tree-list';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnChanges {
  @ViewChild('treeList') treeList: DxTreeListComponent;
  @Input() categories: string[];

  contentListTreeDataSource: DataSource;
  noDataText: string;
  selectedContentList: ContentList;
  toolbarItems = [];
  isManageListPopUpVisible = false;
  expandedRowKeys: string[] = [];
  private contentLists: ContentList[];

  constructor(
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private contentListsFacade: ContentListsFacade
  ) {
    this.noDataText = this.translocoService.translate(`${featureScopeName}.contentListsTree.noData`);

    this.contentListsFacade.contentLists$.pipe(takeUntilDestroyed()).subscribe((contentLists) => {
      this.contentLists = contentLists;
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: contentLists,
        }),
      });
    });

    this.contentListsFacade.selectedContentList$.pipe(takeUntilDestroyed()).subscribe((selectedContentList) => {
      this.selectedContentList = selectedContentList;
    });

    this.setupToolbarItems();
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListsFacade.categoriesUpdated(changes.categories.currentValue);
    //Temporary set the expandedRowKeys empty to fix the issue of tree list having the rows expanded from previous category when switching between categories
    this.expandedRowKeys = [];
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedContentList?.id) {
      this.contentListsFacade.selectedContentListUpdated(selectedRowData[0]);
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowExpanded(e) {
    if (!this.contentLists.some((list) => list.parentId === e.key)) {
      this.contentListsFacade.contentSubListsLoaded(this.categories, e.key);
    }
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onClosePopup() {
    this.isManageListPopUpVisible = false;
  }

  onListAdded(e: ContentList) {
    this.contentListsFacade.contentListAdded(this.categories, e);
    this.contentListsFacade.contentListAddedSuccess$.pipe(take(1)).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listCreatedSuccess`)
      );
    });
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultAddToolbarItem,
        id: 'addListButton',
        tooltipText: this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`),
        itemClicked: (action: MEPToolbarItem) => {
          this.isManageListPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }
}
