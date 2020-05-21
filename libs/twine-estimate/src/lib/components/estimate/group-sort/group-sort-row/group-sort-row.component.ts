import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { BsComboBoxComponent } from "@hcworkspace/twine-libraries";
import { EditingViewSortInfo } from '../editing-group-sort-model';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {

  @Input('viewSortInfo') set setViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.sortRow = value;
    }
  }

  @Input('allViewSortInfo') set setAllViewSortInfo(value: EditingViewSortInfo[]) {
    if (value) {
      this.allSortRow = value;
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.sortRow.divSortGroupRow = value;
    }
  }

  @ViewChild('fieldBsCombo', { static: false })
  set setTextUnit(value: BsComboBoxComponent) {
    this.sortRow.bsComboBox = value;
  }

  @Input() isNewSortRow : boolean = false;
  @Input() isExpandedRow : boolean = false;

  sortRow: EditingViewSortInfo;
  allSortRow: EditingViewSortInfo[];

  constructor() { }

  ngOnInit() {
  }

  toggleExpandSort() {
    this.isExpandedRow = !this.isExpandedRow;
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
