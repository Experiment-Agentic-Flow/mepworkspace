import { Component, OnInit, Input } from '@angular/core';
import { Key } from '@grapecity/wijmo';

@Component({
  selector: 'hcworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss']
})
export class GroupSortPanelComponent implements OnInit {

  @Input() wbsData : string;

  isExpanded: boolean = false;
  isNewGroupSortRow: boolean = false;

  constructor() { }

  ngOnInit() {
  }

  onOpenSidePanel() {
    this.isNewGroupSortRow = true;
    this.isExpanded = true;
    let element = document.getElementById("wbsListDropdown");

    if (element) {
      element.focus();
    }
  }

  addSortRow() {
    this.isNewGroupSortRow = true;
    this.isExpanded = true;

    let element = document.getElementById("bsComboBoxSortPanel");

    if (element) {
      element.focus();
    }
  }

  onKeyupOpenSidePanel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.addSortRow();
    }
  }

  toggleExpandSort() {
    this.isExpanded = !this.isExpanded
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandSort();
    }
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

}
