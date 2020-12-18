import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WbsSet } from '../../models/wbs-set.model';

@Component({
  selector: 'mep-work-breakdown-selection',
  templateUrl: './work-breakdown-selection.component.html',
  styleUrls: ['./work-breakdown-selection.component.scss']
})
export class WorkBreakdownSelectionComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() items: WbsSet[];

  constructor() {}

  ngOnInit() {
    this.items = this.items.sort((a, b) => (a.nodeName < b.nodeName ? -1 : 1));
  }

  onCreateNewWbs(name: string) {
    const wbsSet: WbsSet = {
      nodeId: '',
      nodeName: name,
      treeId: '',
      treeName: '',
      forestId: '',
      context: ''
    }
    return wbsSet;
  }

  onChanges(event: WbsSet) {
    //when a new wbs is created, the items list is sorted alphabetically
    if (event != null && !this.items.find(item => item.nodeName === event.nodeName)) {
      this.items = [...this.items, event];
      this.items = this.items.sort((a, b) => (a.nodeName.toLowerCase() < b.nodeName.toLowerCase() ? -1 : 1));
    }
  }
}
