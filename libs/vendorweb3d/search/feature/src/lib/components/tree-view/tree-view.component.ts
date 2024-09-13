import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, firstValueFrom, of, switchMap } from 'rxjs';
import { TreeViewNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { SearchService } from '../../services/search.service';
import DataSource from 'devextreme/data/data_source';
import { ItemClickEvent, ItemCollapsedEvent, ItemExpandedEvent } from 'devextreme/ui/tree_view';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
})
export class TreeViewComponent implements AfterViewInit {
  dataSource: DataSource;
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService
  ) {
    this.createChildren = this.createChildren.bind(this);
  }

  ngAfterViewInit(): void {
    this.treeView.instance.collapseAll();
  }

  //use when filters and search will be implemented
  private unselectAll() {
    if (!this.treeView) {
      return;
    }
    this.treeView.instance.unselectAll();
    this.treeView.instance.collapseAll();
  }

  createChildren(parentNode): Promise<TreeViewNode[]> {
    return firstValueFrom(
      this.searchFacade.treeData$.pipe(
        filter((nodeMap) => nodeMap && Object.keys(nodeMap).length > 0),
        switchMap((nodeMap) => {
          const children = this.searchService.getChildren(nodeMap, parentNode);
          return of(children);
        })
      )
    );
  }

  onItemExpanded(event: ItemExpandedEvent): void {
    event.itemElement.classList.add('bold');
  }

  onItemCollapsed(event: ItemCollapsedEvent): void {
    event.itemElement.classList.remove('bold');
  }

  onItemClick(event: ItemClickEvent): void {
    if (event.itemData.schedules) {
      this.searchFacade.selectSchedule(event.itemData.parentId as string, event.itemData.schedules[0].id as string);
    }
  }
}
