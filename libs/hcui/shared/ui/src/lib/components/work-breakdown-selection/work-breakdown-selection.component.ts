import { Component, EventEmitter, Input, OnInit, Output, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-work-breakdown-selection',
  templateUrl: './work-breakdown-selection.component.html',
  styleUrls: ['./work-breakdown-selection.component.scss']
})
export class WorkBreakdownSelectionComponent implements OnInit, OnChanges {
  @Input() form: FormGroup = null;
  @Input() items: WbsNode[];
  @Input() isBaseManageWbsEnabled = false;
  @Input() isEditMode = false;
  @Input() gridCellInfo = null;

  @Input() selectedItem: WbsNode;
  @Input() showHeader = true;
  @Output() onManageWbsOptionClicked = new EventEmitter();

  constructor() {}

  ngOnInit() {
    this.items = this.sortItems(this.items);
  }

  ngOnChanges() {
    this.items = this.sortItems(this.items);
  }

  onCreateNewWbs(name: string) {
    const wbsNode: WbsNode = {
      id: null,
      nodeName: name,
      treeId: null,
      forestId: null
    }
    return wbsNode;
  }

  onNodeChange(event: WbsNode, cellInfo = null) {
    //when a new wbs is created, the items list is sorted alphabetically
    if (event != null && !this.items.find(item => item.nodeName === event.nodeName)) {
      this.items = [...this.items, event];
      this.items = this.sortItems(this.items);
    }

    if(this.isEditMode && cellInfo?.value != event?.nodeName){
      cellInfo.setValue(event?.nodeName);
    }
  }

  onManageWbsClicked() {
    this.onManageWbsOptionClicked.emit();
  }

  private sortItems(items: WbsNode[]): WbsNode[] {
    return items.sort((a, b) => (a.nodeName.toLowerCase() < b.nodeName.toLowerCase() ? -1 : 1));
  }
}
