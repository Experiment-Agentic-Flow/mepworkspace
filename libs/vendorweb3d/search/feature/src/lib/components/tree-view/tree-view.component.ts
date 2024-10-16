import { Component, OnInit, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, firstValueFrom, of, Subject, switchMap, take, takeUntil, tap } from 'rxjs';
import { TreeViewNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { SearchService } from '../../services/search.service';
import { ItemClickEvent, ItemCollapsedEvent, ItemExpandedEvent, ItemRenderedEvent } from 'devextreme/ui/tree_view';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
})
export class TreeViewComponent implements OnInit {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  private unsubscribe = new Subject<void>();
  private initialPath: string[] = [];
  previousNodeSelected: HTMLElement;
  activeSchedulePath: string;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService
  ) {
    this.createChildren = this.createChildren.bind(this);
  }

  ngOnInit() {
    this.searchFacade.selectSchedule$
      .pipe(
        take(1),
        takeUntil(this.unsubscribe),
        filter(
          (selectedSchedule: Schedule) =>
            selectedSchedule && (selectedSchedule.schedulePath != null || selectedSchedule.path != null)
        ),
        tap((selectedSchedule: Schedule) => {
          if (selectedSchedule && selectedSchedule.path) {
            this.activeSchedulePath = selectedSchedule.schedulePath;
            this.initialPath = selectedSchedule.path.split('/');
          }
        })
      )
      .subscribe();
  }

  //use when filters and search will be implemented
  // private unselectAll() {
  //   if (!this.treeView) {
  //     return;
  //   }
  //   this.treeView.instance.unselectAll();
  //   this.treeView.instance.collapseAll();
  // }

  private loadScheduleByExistPath(children: TreeViewNode[]): void {
    const index = this.initialPath[0];
    const childNode = children[index];
    this.initialPath.shift();
    if (childNode) {
      setTimeout(() => {
        this.treeView.instance.expandItem(childNode);
      });
    }
  }

  createChildren(parentNode: any): Promise<TreeViewNode[]> {
    return firstValueFrom(
      this.searchFacade.treeData$.pipe(
        filter((nodeMap) => nodeMap && Object.keys(nodeMap).length > 0),
        switchMap((nodeMap) => {
          const children = this.searchService.getChildren(nodeMap, parentNode);
          if (this.initialPath.length) {
            this.loadScheduleByExistPath(children);
          }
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
    if (event.itemData.schedulePath) {
      this.activeSchedulePath = event.itemData.schedulePath;
      if (this.previousNodeSelected) {
        this.previousNodeSelected.classList.remove('active');
      }
      event.itemElement?.classList.add('active');
      this.previousNodeSelected = event.itemElement;
      this.searchFacade.selectSchedule(event.itemData.parentId as string, event.itemData.schedulePath as string);
    }
  }

  onItemRendered(event: ItemRenderedEvent) {
    if (event.itemData?.schedulePath === this.activeSchedulePath) {
      this.previousNodeSelected = event.itemElement;
      event.itemElement?.classList.add('active');
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
