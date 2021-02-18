import { Component, OnInit, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(SummaryHeaderComponent, { static: true }) header: SummaryHeaderComponent;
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

  onDownloadBom(e) {
    this.summaryGrid.downloadBom();
  }

  onRecordsCountChanged(e) {
    this.header.disableDownloadBomButton = (e === null ||  e === 0);
  }
}
