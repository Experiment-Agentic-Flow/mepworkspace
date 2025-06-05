import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, firstValueFrom, of, Subject, switchMap, take, takeUntil, tap } from 'rxjs';
import { TreeViewNode, ParentNode, TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { SearchService } from '../../services/search.service';
import {
  ItemClickEvent,
  ItemCollapsedEvent,
  ItemExpandedEvent,
  ItemRenderedEvent,
  Node,
} from 'devextreme/ui/tree_view';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { ActivatedRoute } from '@angular/router';
import { SearchViewModes, ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
  standalone: false
})
export class TreeViewComponent implements OnInit, OnDestroy {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  @Output() treeViewChanged = new EventEmitter<void>();
  private readonly unsubscribe$ = new Subject<void>();
  initialPath: string[] = [];
  previousNodeSelected: HTMLElement;
  activeSchedulePath: string;
  itemClicked = false;
  isBasicActive: boolean = false;
  treeData: TreeNode[] = [];
  isLoading: boolean = false;
  buttons: ToggleButton[] = [
    {
      label: 'Basic',
      isSelected: false
    },
    {
      label: 'Advanced',
      isSelected: true
    }
  ];
  selectedButton: ToggleButton = this.buttons[0];

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService,
    private route: ActivatedRoute
  ) {
    this.createChildren = this.createChildren.bind(this);
  }

  ngOnInit() {
    this.searchFacade.getIsBasicTreeViewStucture$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(isBasicActive => {
        this.isBasicActive = isBasicActive

        this.buttons.forEach(btn => {
          btn.isSelected = (btn.label === (isBasicActive ? 'Basic' : 'Advanced'));
        });

        this.selectedButton = this.buttons.find(btn => btn.isSelected) ?? this.buttons[0];
      });

    this.loadTreeViewData();
    this.subscribeToQueryParams();
    this.unselectAll();
    this.refreshTreeView();
  }

  loadTreeViewData(): void {
    this.isLoading = true;

    this.searchFacade.treeData$
    .pipe(takeUntil(this. unsubscribe$))
    .subscribe(data => {
      this.treeData = data;
      this.isLoading = false;
    });
  }

  subscribeToQueryParams(): void {
    this.route.queryParams.pipe(takeUntil(this.unsubscribe$)).subscribe((params) => {
      const showCategories = params['showCategories'];
      const mode = params['mode'];
      if (showCategories && mode === SearchViewModes.TreeView) {
        this.subscribeToScheduleState();
      }
    });
  }

  refreshTreeView(): void {
     this.searchService.resetTreeView.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      if (value) {
        this.unselectAll();
      }
    });
  }

  subscribeToScheduleState(): void {
    this.searchFacade.selectSchedule$
      .pipe(
        take(1),
        takeUntil(this.unsubscribe$),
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

  unselectAll() {
    if (!this.treeView) {
      return;
    }
    this.treeView.instance.unselectAll();
    this.treeView.instance.collapseAll();
  }

  loadScheduleByExistPath(children: TreeViewNode[]): void {
    const index = this.initialPath[0];
    const childNode = children[index];
    this.initialPath.shift();
    if (childNode && !this.itemClicked) {
      setTimeout(() => {
        this.treeView.instance.expandItem(childNode);
      });
    }
  }

  createChildren(parentNode: ParentNode): Promise<TreeViewNode[]> {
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
    this.recursiveCollapseChildren(event);
    event.itemElement.classList.remove('bold');
  }

  recursiveCollapseChildren(event: ItemCollapsedEvent): void {
    const treeViewInstance = event.component;
    const collapseAllChildren = (node: Node) => {
      if (node.children) {
        node.children.forEach((childNode: Node) => {
          const isInclude = this.isIncludeNode(childNode.text);
          const isIncludeParent = this.isIncludeNode(childNode.parent.text);
          if (!isInclude || !isIncludeParent) {
            treeViewInstance.collapseItem(childNode.key);
          }

          collapseAllChildren(childNode);
        });
      }
    };

    collapseAllChildren(event.node);
  }

  isIncludeNode(nodeText: string): boolean {
    return this.activeSchedulePath?.includes(nodeText);
  }

  onItemClick(event: ItemClickEvent): void {
    if (event.itemData.schedulePath) {
      this.activeSchedulePath = event.itemData.schedulePath;
      if (this.previousNodeSelected) {
        this.previousNodeSelected.classList.remove('active');
      }
      event.itemElement?.classList.add('active');
      this.previousNodeSelected = event.itemElement;
      this.itemClicked = true;
      this.searchFacade.selectSchedule(event.itemData.parentId as string, event.itemData.schedulePath as string);
      this.searchFacade.clearSelectedProductsWithFiles();
    }
  }

  onItemRendered(event: ItemRenderedEvent) {
    if (event.itemData?.schedulePath === this.activeSchedulePath) {
      this.previousNodeSelected = event.itemElement;
      event.itemElement?.classList.add('active');
    }
  }

  toggle(event: ToggleButton): void {
    this.selectedButton = event;
    this.isBasicActive = event.label === 'Basic';
    this.isLoading = true;

    this.searchFacade.toggleTreeViewStuctureButton(this.isBasicActive);

    this.refreshTreeView();
    this.treeViewChanged.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
