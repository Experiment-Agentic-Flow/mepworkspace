import { Component, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { DxTreeViewComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { MEPTreeItem } from './models/tree-item';
import { ExpandEvent } from './models/expand-event.enum';

@Component({
  selector: 'mep-tree',
  templateUrl: './mep-tree.component.html',
  styleUrls: ['./mep-tree.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MepTreeComponent {
  @ViewChild('treeView') treeView: DxTreeViewComponent;

  // mep-toolbar
  @Input() toolbarItems: MEPToolbarItem[];
  @Input() toolbarHeight = 36;

  // dx-tree-view
  @Input() dataSource: DataSource | any;
  @Input() noDataText: string;
  @Input() keyExpr: string | Function;
  @Input() displayExpr: string | Function;
  @Input() parentIdExpr: string | Function;
  @Input() hasItemsExpr: string | Function;
  @Input() itemsExpr: string | Function;
  @Input() width: number; // in pixels
  @Input() rootValue: any;
  @Input() selectByClick = true;
  @Input() createChildren: Function;
  @Input() expandEvent: ExpandEvent;
  @Input() expandedExpr: string | Function;
  @Input() selectNodesRecursive: boolean;
  @Input() selectionMode: string;
  @Input() animationEnabled: boolean;

  // custom
  @Input() idPrefix: string;
  @Input() itemTemplates: MEPTreeItem[];

  @Output() selectionChangedEvent = new EventEmitter<any>();
  @Output() itemSelectionChangedEvent = new EventEmitter<any>();
  @Output() itemCollapsedEvent = new EventEmitter<any>();
  @Output() itemExpandedEvent = new EventEmitter<any>();
  @Output() contentReadyEvent = new EventEmitter<any>();
  @Output() itemClickEvent = new EventEmitter<any>();

  onSelectionChanged(e) {
    this.selectionChangedEvent.emit(e);
  }

  onItemSelectionChanged(e) {
    this.itemSelectionChangedEvent.emit(e);
  }

  onItemCollapsed(e) {
    this.itemCollapsedEvent.emit(e);
  }

  onItemExpanded(e) {
    this.itemExpandedEvent.emit(e);
  }

  onContentReady(e) {
    this.contentReadyEvent.emit(e);
  }

  onItemClick(e) {
    this.itemClickEvent.emit(e);
  }

  get expandEventEnum() {
    return ExpandEvent;
  }
}
