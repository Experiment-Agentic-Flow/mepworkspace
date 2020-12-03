import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  groupingList = [
    { id: 'id-1', name: 'Drawing' },
    { id: 'id-2', name: 'System' },
    { id: 'id-3', name: 'Item Type' },
    { id: 'id-4', name: 'Manufacturer' },
    { id: 'id-5', name: 'Supplier' }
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
