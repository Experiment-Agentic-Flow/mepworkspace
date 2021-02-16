import { Component, OnInit } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  groupByColumns: string[] = [];

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
  }

  onGroupingIdsChanged(groupingIds: string[]) {
    this.groupByColumns = groupingIds;
  }

  onEmptyValueChange(property: keyof EstimateLineItem, ) {
    switch(property) {
      case 'netPrice':
      case 'labor':
        this.summaryFacade.loadSummaryNotifications();
    }
  }
}
