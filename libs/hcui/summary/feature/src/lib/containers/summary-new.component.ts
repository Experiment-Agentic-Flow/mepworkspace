import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  groupingList = [
    { id: 'id-1', name: 'Item 1' },
    { id: 'id-2', name: 'Item 2' },
    { id: 'id-3', name: 'Item 3' },
  ];
  groupingVisible = false;

  constructor() { }

  ngOnInit() {
  }

  openGroupings() {
    this.groupingVisible = false;
    setTimeout(() => {
      this.groupingVisible = true;
    }, 200);
  }
}
