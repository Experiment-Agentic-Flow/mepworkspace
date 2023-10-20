import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ContentListTreeFacade } from '@hcworkspace/shared/content/list-management/data-access';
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
  providers: [ContentListTreeFacade],
})
export class ContentListTreeComponent implements OnChanges {
  @ViewChild('treeList') treeList: DxTreeListComponent;
  @Input() categories: string[];

  contentListTreeDataSource: DataSource;
  noDataText: string;
  selectedList: ContentList;
  toolbarItems = [];
  isManageListPopUpVisible = false;
  expandedRowKeys: string[] = [];
  private lists: ContentList[];

  constructor(
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private contentListTreeFacade: ContentListTreeFacade
  ) {
    this.noDataText = this.translocoService.translate(`${featureScopeName}.contentListsTree.noData`);

    this.contentListTreeFacade.lists$.pipe(takeUntilDestroyed()).subscribe((lists) => {
      this.lists = lists;
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: lists,
        }),
      });
    });

    this.contentListTreeFacade.selectedList$.pipe(takeUntilDestroyed()).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });

    this.setupToolbarItems();
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListTreeFacade.categoriesUpdated(changes.categories.currentValue);
    //Temporary set the expandedRowKeys empty to fix the issue of tree list having the rows expanded from previous category when switching between categories
    this.expandedRowKeys = [];
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedList?.id) {
      this.contentListTreeFacade.listSelected(selectedRowData[0]);
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowExpanded(e) {
    if (!this.lists.some((list) => list.parentId === e.key)) {
      this.contentListTreeFacade.listsLoaded(this.categories, e.key);
    }
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onClosePopup() {
    this.isManageListPopUpVisible = false;
  }

  onListAdded(e: ContentList) {
    this.contentListTreeFacade.listAdded(this.categories, e);
    this.contentListTreeFacade.listAddedSuccess$.pipe(take(1)).subscribe(() => {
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
