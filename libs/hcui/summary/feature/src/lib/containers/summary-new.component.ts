import { Component } from '@angular/core';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent {
  columnGroupingDataFields: string[] = [];

  constructor() { }

  onGroupingIdsChanged(e) {
    this.columnGroupingDataFields = e;
  }
}
