import { Component, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { DxTreeListComponent } from 'devextreme-angular';
import { ISearchFilterPanelComponent } from '../../models/filter-panel-component';
import { FilterCategory } from '../../models/filter-category';
import { Node } from 'devextreme/ui/tree_list';
import { FilterComponentConfig } from '../../models/filter-component-config';

@Component({
  selector: 'mep-content-search-filter-tree',
  templateUrl: './search-filter-tree.component.html',
  styleUrls: ['./search-filter-tree.component.scss'],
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
    this.removeLeafNode(value);
  }

  @Input() categorySearchLevel: 'all' | 'leaf';

  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() itemExpanded = new EventEmitter<string>();
  @Output() itemCollapsed = new EventEmitter<string>();
  @Output() itemSelected = new EventEmitter<string>();

  dataSource: DataSource;
  expandedNodeKeys: string[] = [];
  selectedRowKeys: string[] = [];

  constructor() {}

  onRowCollapsed(e: Node) {
    this.updateExpandedNodeKeys(e);
    this.selectionChanged.emit([...this.expandedNodeKeys]);
  }

  onRowExpanded(e: Node) {
    this.updateExpandedNodeKeys(e);
    const lastSelectedKey = e.key;
    this.expandedNodeKeys.push(lastSelectedKey);
    let currentNode = this.treeList.instance.getNodeByKey(lastSelectedKey);

    while (this.categorySearchLevel !== 'all' && currentNode.hasChildren && currentNode.children?.length === 1) {
      currentNode = currentNode.children[0];
      this.expandedNodeKeys.push(currentNode.key);
    }

    this.selectionChanged.emit([...this.expandedNodeKeys]);

    setTimeout(() => {
      this.treeList?.instance?.navigateToRow(lastSelectedKey);
    });
  }

  onCellClick(e: Node) {
    this.selectedRowKeys = [e.key];

    const currentNode = this.treeList.instance.getNodeByKey(e.key);
    this.expandedNodeKeys.includes(currentNode.key)
      ? this.treeList.instance.collapseRow(currentNode.key)
      : this.treeList.instance.expandRow(currentNode.key);

    if (!currentNode?.hasChildren && this.expandedNodeKeys[this.expandedNodeKeys.length - 1] !== e.key) {
      this.selectionChanged.emit([...this.expandedNodeKeys, e.key]);
    }
  }

  isRowSelected(currentRowKey: string) {

    return this.selectedRowKeys.includes(currentRowKey);
  }

  private updateExpandedNodeKeys(e: Node) {
    const currentNode = this.treeList.instance.getNodeByKey(e.key);
    const currentNodeParentIndex = this.expandedNodeKeys.findIndex((key) => key === currentNode.parent.key);
    this.expandedNodeKeys.splice(currentNodeParentIndex + 1, this.expandedNodeKeys.length);
  }

  private removeLeafNode(nodeKeys: string[]) {
    if (nodeKeys.length > 0 && !this.treeList.instance.getNodeByKey(nodeKeys[nodeKeys.length - 1])?.hasChildren) {
      this.expandedNodeKeys.pop();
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
