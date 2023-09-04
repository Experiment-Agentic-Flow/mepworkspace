import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Category, ContentListManagementFacade, ContentListTreeItem } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DxTreeListComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnInit {
  @ViewChild('treeList', { static: false }) treeList: DxTreeListComponent;
  @Input() categories: Category[];

  contentListTreeDataSource: DataSource;
  contentListTreeItems: ContentListTreeItem[] = [];
  expandedFolderKeys: string[] = [];
  noDataText = '';
  rootValue = '';

  constructor(private translocoService: TranslocoService, private contentListManagementFacade: ContentListManagementFacade) {}

  ngOnInit() {
    this.noDataText = this.translocoService.translate('listManagement.favoriteListsFoldersTree.noData');
    this.rootValue = '-1'; 

    this.contentListManagementFacade.loadContentListTreeItems(this.categories);
    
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

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onCellClick(e) {
    //if raw is already selected and Ctrl key is also pressed, stop propagation of the event and 'onSelectionChanged' won't be fired
    //this way is avoided deselecting a node with Ctrl+'mouse_click on selected node'
    if (e.row?.isSelected && e.event.ctrlKey) {
      e.event.stopImmediatePropagation();
    }
  }

  onRowExpanding(treeFolder) {
    if(!this.contentListTreeItems.find((contentListTreeItem) => contentListTreeItem.parentId === treeFolder.key)) { 
      this.contentListManagementFacade.loadContentListTreeItems(this.categories, treeFolder.key);
    }
    
    // if (!this.contentListTreeItems.find((contentListTreeItem) => contentListTreeItem.id === treeFolder.key && !contentListTreeItem.parentId)) {
    //   this.contentListManagementFacade.addExpandedListTreeKey(treeFolder.key);
    // }
  }

  onRowCollapsed(e) {
    this.contentListManagementFacade.removeExpandedListTreeKey(e.key);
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

  private getMechanicalFolders(): ContentListTreeItem[] {
    const foldersMocked: ContentListTreeItem[] = [
        {
          id: '7',
          parentId: null,
          hasItems: true,
          name: 'AlexMechParent',
        },
        {
          id: '71',
          parentId: '7',
          hasItems: false,
          name: 'AlexMechChild1',
        },
        {
          id: '72',
          parentId: '7',
          hasItems: false,
          name: 'AlexMechChild2',
        },
        {
          id: '8',
          parentId: null,
          hasItems: true,
          name: 'DanutMechParent',
        },
        {
          id: '81',
          parentId: '8',
          hasItems: true,
          name: 'DanutMechChild1',
        },
        {
          id: '811',
          parentId: '81',
          hasItems: false,
          name: 'DanutChildChildMech21',
        },
        {
          id: '82',
          parentId: '8',
          hasItems: false,
          name: 'DanutMechChild2',
        },
        {
          id: '83',
          parentId: null,
          hasItems: false,
          name: 'SingleMechParent',
        },
      ];

      return foldersMocked;
  }

  private getElectricalFolders(): ContentListTreeItem[] {
    const foldersMocked: ContentListTreeItem[] = [
        {
          id: '1',
          parentId: null,
          hasItems: true,
          name: 'AlexParent',
        },
        {
          id: '11',
          parentId: '1',
          hasItems: false,
          name: 'AlexChild1',
        },
        {
          id: '12',
          parentId: '1',
          hasItems: false,
          name: 'AlexChild2',
        },
        {
          id: '2',
          parentId: null,
          hasItems: true,
          name: 'DanutParent',
        },
        {
          id: '21',
          parentId: '2',
          hasItems: true,
          name: 'DanutChild1',
        },
        {
          id: '211',
          parentId: '21',
          hasItems: false,
          name: 'DanutChildChild21',
        },
        {
          id: '22',
          parentId: '2',
          hasItems: false,
          name: 'DanutChild2',
        },
        {
          id: '3',
          parentId: null,
          hasItems: false,
          name: 'SingleParent',
        },
      ];

      return foldersMocked;
  }

}
