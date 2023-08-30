import { Component, EventEmitter, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { FavoriteListsFacade, FavoritesFolder } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultDeleteToolbarItem,
  defaultDragToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent, DxTreeListComponent } from 'devextreme-angular';
import { DxoAppointmentDraggingComponent } from 'devextreme-angular/ui/nested';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-favorite-lists-folder-tree',
  templateUrl: './favorite-lists-folder-tree.component.html',
  styleUrls: ['./favorite-lists-folder-tree.component.scss'],
})
export class FavoriteListsFolderTreeComponent implements OnInit, OnDestroy {
  @ViewChild('treeList', { static: false }) treeList: DxTreeListComponent;

  unsubscribe$ = new Subject<void>();
  favoriteListsFoldersDataSource: DataSource;
  toolbarItems = [];
  isSpinnerVisible = false;
  noDataText = '';
  folderIdsToExpand: string[] = [];
  selectedFolder: FavoritesFolder;
  rootValue = '';
  activeIndustry = '';
  folders: FavoritesFolder[];

  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();

  constructor(private translocoService: TranslocoService, private favoriteListsFacade: FavoriteListsFacade) {}

  ngOnInit() {
    this.isSpinnerVisible = true;
    this.noDataText = this.translocoService.translate('favoriteLists.favoriteListsFoldersTree.noData');

    this.favoriteListsFacade.activeIndustry$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeIndustry) => {
      this.rootValue = '-1';
      this.favoriteListsFacade.loadFolders(activeIndustry);
      this.activeIndustry = activeIndustry;
    });

    this.favoriteListsFacade.folders$.pipe(takeUntil(this.unsubscribe$)).subscribe((folders) => {
      this.folders = folders;

      this.favoriteListsFoldersDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: folders,
        }),
      });
    });

    this.setToolbarItems();

    this.favoriteListsFacade.selectedFolder$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedFolder) => {
      this.selectedFolder = selectedFolder;
    });

    this.favoriteListsFacade.expandedFoldersKeys$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((expandedFoldersKeys) => {
        this.folderIdsToExpand = expandedFoldersKeys;
      });
  }

  onContentReady() {
    this.isSpinnerVisible = false;
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onCellClick(e) {
    //if raw is already selected and Ctrl key is also pressed, stop propagation of the event and 'onSelectionChanged' won't be fired
    //this way is avoided deselecting a node with Ctrl+'mose_click on selected node'
    if (e.row?.isSelected && e.event.ctrlKey) {
      e.event.stopImmediatePropagation();
    }
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedFolder?.id) {
      this.favoriteListsFacade.selectedFolderChanged(selectedRowData[0], this.activeIndustry);
    }
  }

  onRowExpanding(treeFolder) {
      this.favoriteListsFacade.addExpandedFolderKey(treeFolder.key);
  }

  onRowCollapsed(e) {
    this.favoriteListsFacade.removeExpandedFolderKey(e.key);
    const selectedRowData = this.treeList.instance.getSelectedRowsData();
    if (selectedRowData[0]) {
      if (selectedRowData[0].id === e.key) {
        return;
      }
      const isParent = this.isParentForNode(e.key, selectedRowData[0].parentId);
      if (isParent) {
        this.treeList.instance.selectRows(e.key, true);
        this.treeList.instance.deselectRows(selectedRowData[0].id);
      }
    }
  }

  isParentForNode(collapsedId, parentId) {
    let found = false;
    if (parentId === collapsedId) {
      found = true;
    }
    while (!found) {
      if (parentId) {
        const parentNode = this.treeList.instance.getNodeByKey(parentId);
        parentId = parentNode.data?.parentId;
        if (parentNode.data?.id === collapsedId) {
          found = true;
          break;
        }
      } else {
        break;
      }
    }
    return found;
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultDragToolbarItem,
        id: 'dragFolderButton',
      }),
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        id: 'deleteFolderButton',
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        id: 'editFolderButton',
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        id: 'addFolderButton',
      }),
    ] as MEPToolbarItem[];
  }

  onShowing(_: any) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
