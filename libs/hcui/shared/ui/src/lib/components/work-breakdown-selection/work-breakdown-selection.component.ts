import { Component, EventEmitter, Input, OnInit, Output, OnChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { NgSelectModule, NgOption, NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-work-breakdown-selection',
  templateUrl: './work-breakdown-selection.component.html',
  styleUrls: ['./work-breakdown-selection.component.scss'],
})
export class WorkBreakdownSelectionComponent implements OnInit, OnChanges {
  loading = false;
  isOpen = false;
  @Input() form: FormGroup = null;
  @Input() items: WbsNode[];
  @Input() isBaseManageWbsEnabled = false;
  @Input() isEditMode = false;

  @Input() selectedItem: WbsNode;
  @Input() showHeader = true;
  @Output() onManageWbsOptionClicked = new EventEmitter();
  @Output() itemChanged = new EventEmitter();
  @ViewChild('workBreakdownSelection') private wbsNgSelect: NgSelectComponent;

  constructor() {}

  ngOnInit() {
    this.items = this.sortItems(this.items);
  }

  ngOnChanges() {
    this.items = this.sortItems(this.items);
  }

  onCreateNewWbs = (name: string) => {
    const nameTrim = name.trim();
    const wbsNode: WbsNode = {
      id: null,
      nodeName: nameTrim,
      treeId: null,
      forestId: null,
      deleted: false,
    };
    let isExistingWbs = this.items.find((item) => item.nodeName === nameTrim);
    if (isExistingWbs) {
      this.selectedItem = isExistingWbs;
      this.wbsNgSelect.close();
      return;
    } else {
      this.items = [...this.items, wbsNode];
      return wbsNode;
    }
  };

  onNodeChange(nodeEvent: WbsNode) {
    if (nodeEvent != null) {
      if (this.items.find((item) => item.nodeName === nodeEvent.nodeName)) {
        this.items = this.sortItems(this.items);
        let wbsSelected = this.wbsNgSelect.itemsList._items.find((item) => item.label === nodeEvent.nodeName);
        this.wbsNgSelect.select(wbsSelected);
      } else {
        //when a new wbs is created, the items list is sorted alphabetically
        this.items = [...this.items, nodeEvent];
        this.items = this.sortItems(this.items);
      }
    }

    if (this.isEditMode) {
      this.itemChanged.emit(nodeEvent);
    }
  }

  onManageWbsClicked() {
    this.onManageWbsOptionClicked.emit();
  }

  private sortItems(items: WbsNode[]): WbsNode[] {
    return items.sort((a, b) => (a.nodeName.toLowerCase() < b.nodeName.toLowerCase() ? -1 : 1));
  }
}
