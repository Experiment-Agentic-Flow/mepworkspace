import { Component } from '@angular/core';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent {
  groupByColumns: string[] = [];

  constructor() { }

  onGroupingIdsChanged(groupingIds: string[]) {
    this.groupByColumns = groupingIds;
  }
}
