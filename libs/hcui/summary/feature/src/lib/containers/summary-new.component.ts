import { Component, OnInit, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { MepEstimateFooterComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(MepEstimateFooterComponent, { static: true }) footer: MepEstimateFooterComponent;
  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
  }

  onEmptyValueChange(property: keyof EstimateLineItem, ) {
    switch(property) {
      case 'netPrice':
      case 'labor':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onActionTriggered(e) {
    this.summaryGrid.downloadBom();
  }

  onRecordsCountChanged(e) {
    this.footer.disableActionButton = (e === null ||  e === 0);
  }
}
