import { Component, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { DxTreeListComponent } from 'devextreme-angular';
import { ISearchFilterPanelComponent } from '../../models/filter-panel-component';
import { FilterCategory } from '../../models/filter-category';

@Component({
  selector: 'mep-content-search-filter-tree',
  templateUrl: './search-filter-tree.component.html',
  styleUrls: ['./search-filter-tree.component.scss'],
})
export class SearchFilterTreeComponent implements ISearchFilterPanelComponent {
  private filterCategories: FilterCategory[] = [];
  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;
  @Input() set filters(value: FilterCategory[]) {
    this.filterCategories = value;
    this.buildStore();
  }

  @Input() set selectedFilterIds(value: string[]) {
    this.expandedRowKeys = value;
    //console.log(value);
    // const lastFilter = this.treeList?.instance.getNodeByKey(this.expandedRowKeys[this.expandedRowKeys.length - 1]);
    // if (!lastFilter?.hasChildren) {
    //   this.expandedRowKeys.pop();
    // }
  }

  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() itemExpanded = new EventEmitter<string>();
  @Output() itemCollapsed = new EventEmitter<string>();
  @Output() itemSelected = new EventEmitter<string>();

  dataSource: any;
  expandedRowKeys: any[] = [];
  rootValue = 'root';

  constructor() {}

  onRowCollapsed(e) {
    this.updateFilters(e);
    this.selectionChanged.emit([...this.expandedRowKeys]);
  }

  onRowExpanded(e) {
    this.updateFilters(e);
    this.expandedRowKeys.push(e.key);
    //this.selectionChanged.emit([...this.expandedRowKeys]);
    //first time the children are not loaded thats why the auto-search
    //now I traverse every category and update correctly
    let currentNode = this.treeList.instance.getNodeByKey(e.key);
    while (currentNode.hasChildren && currentNode.children?.length === 1) {
      currentNode = currentNode.children[0];
      this.expandedRowKeys.push(currentNode.key);
    }

    console.log('on row expanded', this.expandedRowKeys);
    this.selectionChanged.emit([...this.expandedRowKeys]);
  }

  onCellClick(e: { data: FilterCategory; key: string }) {
    const currentNode = this.treeList.instance.getNodeByKey(e.key);
    const lastNode = this.treeList?.instance.getNodeByKey(this.expandedRowKeys[this.expandedRowKeys.length - 1]);
    if (!currentNode.hasChildren) {
      if (!lastNode?.hasChildren) {
        this.expandedRowKeys.pop();
      }
      console.log('cell click selection changed', [...this.expandedRowKeys, e.key]);
      this.selectionChanged.emit([...this.expandedRowKeys, e.key]);
    }
  }

  private updateFilters(e) {
    const currentNode = this.treeList.instance.getNodeByKey(e.key);
    const currentNodeParentIndex = this.expandedRowKeys.findIndex((key) => key === currentNode.parent.key);
    this.expandedRowKeys.splice(currentNodeParentIndex + 1, this.expandedRowKeys.length);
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
