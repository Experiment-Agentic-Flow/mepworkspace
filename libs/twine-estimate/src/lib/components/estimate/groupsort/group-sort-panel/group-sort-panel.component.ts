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
  }

  addSortRow() {
    this.isNewGroupSortRow = true;
    this.isExpanded = true;

    let element = document.getElementById("bsComboBoxSortPanel");

    if (element) {
      element.focus();
    }
  }

  onKeyupAddSortRow(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.addSortRow();
    }
  }
}
