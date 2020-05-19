import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';

@Component({
  selector: 'hcworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss']
})
export class GroupSortRowComponent implements OnInit {

  @Input() isNewSortRow : boolean = false;
  @Input() isExpandedRow : boolean = false;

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
