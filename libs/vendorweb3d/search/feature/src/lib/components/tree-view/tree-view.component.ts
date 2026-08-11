import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, firstValueFrom, of, Subject, switchMap, take, takeUntil, tap } from 'rxjs';
import { TreeViewNode, ParentNode, TreeNode, Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { SearchService } from '../../services/search.service';
import {
  ItemClickEvent,
  ItemCollapsedEvent,
  ItemExpandedEvent,
  ItemRenderedEvent,
  Node,
} from 'devextreme/ui/tree_view';
import { ActivatedRoute } from '@angular/router';
import { SearchViewModes, ToggleButton, TreeViewType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TreeViewComponent implements OnInit, OnDestroy {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  @Input() isBasicTreeStructure: boolean;
  @Output() treeViewChanged = new EventEmitter<void>();

  private readonly unsubscribe$ = new Subject<void>();
  initialPathSegments: string[] = [];
  expandedNodes = new Set<string>();
  previousNodeSelected: HTMLElement;
  activeSchedulePath: string;
  itemClicked = false;
  treeData: TreeNode[] = [];
  isLoading: boolean = false;
  switchingBetweenTreeViews: boolean = false;
  buttons: ToggleButton[] = [
    {
      label: TreeViewType.BASIC,
      isSelected: false,
    },
    {
      label: TreeViewType.ADVANCED,
      isSelected: true,
    },
  ];
  readonly unitsIndex = 0;
  readonly manufacturerIndex = 2;
  readonly productlineIndex = 3;

  constructor(
    private readonly searchFacade: Vendorweb3dSearchFacade,
    private readonly searchService: SearchService,
    private readonly route: ActivatedRoute
  ) {
    this.createChildren = this.createChildren.bind(this);
  }

  ngOnInit() {
    this.createTreeViewButtons();
    this.loadTreeViewData();
  }

  createTreeViewButtons(): void {
    this.buttons.forEach((btn) => {
      btn.isSelected = btn.label === (this.isBasicTreeStructure ? TreeViewType.BASIC : TreeViewType.ADVANCED);
    });
  }

  loadTreeViewData(): void {
    this.isLoading = true;

    this.searchFacade.treeData$.pipe(takeUntil(this.unsubscribe$)).subscribe((data) => {
      this.treeData = data;
      this.isLoading = false;
      this.expandedNodes.clear();

      this.subscribeToQueryParams();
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

  subscribeToScheduleState(): void {
    this.searchFacade.selectSchedule$
      .pipe(
        take(1),
        takeUntil(this.unsubscribe$),
        filter(
          (selectedSchedule: Schedule) => selectedSchedule?.schedulePath != null || selectedSchedule?.path != null
        ),
        tap((selectedSchedule: Schedule) => {
          if (selectedSchedule?.schedulePath) {
            this.activeSchedulePath = selectedSchedule.schedulePath;
            const advancedPathSegments = selectedSchedule.schedulePath.replace('.\\', '').split('\\');

            // get units, manufacturer and productline segments from advancedPathSegments
            const basicPathSegments = advancedPathSegments.filter((_, idx) =>
              [this.unitsIndex, this.manufacturerIndex, this.productlineIndex].includes(idx)
            );
            this.initialPathSegments = this.isBasicTreeStructure ? basicPathSegments : advancedPathSegments;
          }
        })
      )
      .subscribe();
  }

  loadScheduleByExistPath(children: TreeViewNode[]): void {
    const segment = this.initialPathSegments[0];
    const childNode = children.find((node) => node.text === segment);

    if (childNode) {
      setTimeout(() => {
        if (!this.expandedNodes.has(segment)) {
          this.initialPathSegments.shift();
        }

        this.treeView.instance.expandItem(childNode);

        this.expandedNodes.add(segment);
      });
    }
  }

  createChildren(parentNode: ParentNode): Promise<TreeViewNode[]> {
    return firstValueFrom(
      this.searchFacade.treeData$.pipe(
        filter((nodeMap) => nodeMap && Object.keys(nodeMap).length > 0),
        switchMap((nodeMap) => {
          const children = this.searchService.getChildren(nodeMap, parentNode);
          if (this.initialPathSegments.length) {
            this.loadScheduleByExistPath(children);
          }
          return of(children);
        })
      )
    );
  }

  onItemExpanded(event: ItemExpandedEvent): void {
    event.itemElement.classList.add('bold');

    setTimeout(() => {
      const selectedNode = event.node.children?.find((child) => child.selected);

      if (selectedNode && this.switchingBetweenTreeViews) {
        this.switchingBetweenTreeViews = false;
        this.previousNodeSelected.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
      }
    });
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

      this.treeView?.instance.selectItem(event.itemData);
      // eslint-disable-next-line max-len
      this.searchFacade.selectSchedule(
        event.itemData.id as string,
        event.itemData.schedulePath as string,
        event.itemData.manufProductLine as number
      );

      this.searchFacade.clearSelectedProductsWithFiles();
    }
  }

  onItemRendered(event: ItemRenderedEvent) {
    if (event.itemData?.schedulePath === this.activeSchedulePath) {
      this.previousNodeSelected = event.itemElement;
      event.itemElement?.classList.add('active');
      this.treeView?.instance.selectItem(event.itemData);
    }
  }

  toggle(event: ToggleButton): void {
    this.isBasicTreeStructure = event.label === TreeViewType.BASIC;
    this.isLoading = true;
    this.switchingBetweenTreeViews = true;

    this.searchFacade.toggleTreeViewBasicStructure(this.isBasicTreeStructure);
    this.treeViewChanged.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
