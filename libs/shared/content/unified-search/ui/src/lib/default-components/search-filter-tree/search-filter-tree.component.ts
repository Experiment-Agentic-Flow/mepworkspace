import { Component, Input, EventEmitter, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { DxTreeListComponent } from 'devextreme-angular';
import { ISearchFilterPanelComponent } from '../../models/filter-panel-component';
import { FilterCategory } from '../../models/filter-category';
import { Node } from 'devextreme/ui/tree_list';
import { FilterComponentConfig } from '../../models/filter-component-config';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-content-search-filter-tree',
  templateUrl: './search-filter-tree.component.html',
  styleUrls: ['./search-filter-tree.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchFilterTreeComponent implements ISearchFilterPanelComponent {
  private filterCategories: FilterCategory[] = [];
  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;

  @Input() config: FilterComponentConfig;
  @Input() set filters(value: FilterCategory[]) {
    this.filterCategories = value;
    this.buildStore();
  }

  @Input() set selectedFilterIds(value: string[]) {
    this.expandedNodeKeys = value;
    this.handleLeafNode(value);
  }

  @Input() categorySearchLevel: 'all' | 'leaf';

  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() itemExpanded = new EventEmitter<string>();
  @Output() itemCollapsed = new EventEmitter<string>();
  @Output() itemSelected = new EventEmitter<string>();

  dataSource: DataSource;
  expandedNodeKeys: string[] = [];
  selectedRowKeys: string[] = [];
  noDataText: string;

  constructor(private translocoService: TranslocoService) {
    this.noDataText = this.translocoService.translate(`contentSearch.defaultComponents.searchResults.noData`);
  }

  onFilterRowCollapsed(e: Node) {
    this.truncateExpandedNodeKeysToParent(e);
    this.selectionChanged.emit([...this.expandedNodeKeys]);
  }

  onFilterRowExpanded = (e: Node) => {
    this.truncateExpandedNodeKeysToParent(e);
    const expandedFilterKey = e.key;
    this.expandedNodeKeys.push(expandedFilterKey);

    // Recursively expands child nodes (that have been loaded due to historical selection)
    // This functionality should be reworked and potentially moved to the panel component
    // as a responsibility of the feature.
    // HON-30441
    var currentNode = this.treeList.instance.getNodeByKey(expandedFilterKey);
    while (this.categorySearchLevel === 'leaf' && currentNode.hasChildren && currentNode.children?.length === 1) {
      currentNode = currentNode.children[0];
      this.expandedNodeKeys.push(currentNode.key);
    }
    this.selectionChanged.emit([...this.expandedNodeKeys]);

    setTimeout(() => {
      this.treeList?.instance?.navigateToRow(expandedFilterKey);
    });
  };

  onFilterCellClicked(e: Node) {
    const selectedNode = this.treeList.instance.getNodeByKey(e.key);
    // When clicking on a filter that has children we just want to expand/collapse it. Emitting the change in selection will be part of that corresponding event.
    if (selectedNode.hasChildren) {
      this.selectedRowKeys = [e.key];
      if (this.expandedNodeKeys.includes(selectedNode.key)) {
        this.treeList.instance.collapseRow(selectedNode.key);
      } else {
        this.treeList.instance.expandRow(selectedNode.key);
      }
      // When clicking a leaf node for the first time we want to emit a change in selected keys
    } else if (!this.selectedRowKeys.some((selectedFilterKey) => selectedFilterKey === e.key)) {
      this.selectedRowKeys = [e.key];
      this.selectionChanged.emit([...this.expandedNodeKeys, e.key]);
    } else {
      // When clicking a leaf node that is already selected, do nothing.
    }
  }

  isRowSelected(currentRowKey: string) {
    return this.selectedRowKeys.includes(currentRowKey);
  }

  private truncateExpandedNodeKeysToParent(expandedNode: Node) {
    const currentNode = this.treeList.instance.getNodeByKey(expandedNode.key); // usnure why we are getting the node again.
    const currentNodeParentIndex = this.expandedNodeKeys.findIndex((key) => key === currentNode.parent.key);
    this.expandedNodeKeys.splice(currentNodeParentIndex + 1, this.expandedNodeKeys.length);
  }

  /**
   * Hanldes the scenario where a filter may have been auto selected (data-access layer) as it was determined to be a leaf filter
   * In that scenario a search is automatically initiated for the leaf filter and the filter added to a list of selectedKeys in state
   * This result is that we need to ensures the UI remains in sync by:
   * 1. Updating the selected key for the automatically selected leaf node
   * 2. Cleaning up expanded keys as the leaf node is not to be marked expanded (as it has no children)
   *
   * The auto search leaf filter functionality should be reworked so that it does not require this kind of syncronisation / workarounds.
   * It would seem a simpler approach to orchestrate this component it via the associated panel component if we do not want to keep the
   * responsibility here in the UI component.
   *
   * Raised ticket HON-30441
   */
  private handleLeafNode(nodeKeys: string[]) {
    if (nodeKeys.length > 0) {
      var lastSelectedNodeKey = nodeKeys[nodeKeys.length - 1];
      var lastSelectedNode = this.treeList.instance.getNodeByKey(lastSelectedNodeKey);
      if (!lastSelectedNode?.hasChildren) {
        this.selectedRowKeys = [lastSelectedNodeKey];
        this.expandedNodeKeys.pop();
      }
    } else {
      this.selectedRowKeys = [];
    }
  }

  private buildStore() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.filterCategories,
      }),
    });
  }
}
