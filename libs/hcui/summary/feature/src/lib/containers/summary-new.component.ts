import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { MantaEmailRequestModel, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SendQuoteComponent } from '../components/send-quote/send-quote.component';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import * as _ from 'lodash';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

const emptySendQuoteModel: MantaEmailRequestModel = {
  subject: null,
  fromName: null,
  fromAddress: null,
  vendors: [
    {
      vendorName: '',
      vendorEmail: ''
    }
  ],
  //documentType: 'excel',
  textContent: null,
  htmlContent: null,
  estimateName: null,
  tenantName: null,
  summaryView: null,
  attachments: [],
  id: null,
  estimateId: null,//this is the loosely defined value that end user can provide
  dueDate: null, //estimate due date
  estimate: null,
  drawings: [],
  //attachedFiles: []
};

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(SummaryHeaderComponent, { static: true }) header: SummaryHeaderComponent;
  @ViewChild(SendQuoteComponent, { static: true }) sendQuoteComponent: SendQuoteComponent;

  alive = true;
  estimateVersion = 1;
  selectionCount = 0;
  selectedItemIds: string[][] = [];

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    estimatesFacade: EstimatesFacade
  ) {
    this.sendQuoteModel = _.cloneDeep(emptySendQuoteModel);

    this.stateService.sessionToken$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      emptySendQuoteModel.fromName = x.name;
      emptySendQuoteModel.fromAddress = x.email;
    });

    estimatesFacade.selectedEstimate$.pipe(take(1)).subscribe(estimate => {
      if (estimate.version < 2) {
        const vendorQuoteText = this.translocoService.translateObject('summary.sendQuote.vendorQuote');
        emptySendQuoteModel.subject = vendorQuoteText; //+ ' ' + (this.vendorQuoteList.size + 1);
      }
    });
  }

  public showSendQuote = false;
  sendQuoteModel: MantaEmailRequestModel;

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
  }

  onEmptyValueChange(property: keyof EstimateLineItem,) {
    switch (property) {
      case 'netPrice':
      case 'labor':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onDownloadBom(e) {
    this.summaryGrid.downloadBom();
  }

  onRecordsCountChanged(e) {
    this.header.disableDownloadBomButton = (e === null || e === 0);
  }

  onSendQuote(e) {
    this.showSendGroupPanel();
  }

  onSelectionChanges(selectedRows: any) {
    this.selectionCount = selectedRows.length;
    this.selectedItemIds = selectedRows.map(row => row.id);
  }

  showSendGroupPanel() {
    if (!this.showSendQuote) {
      this.sendQuoteModel = _.cloneDeep(emptySendQuoteModel);
      this.showSendQuote = true;
      this.sendQuoteComponent.startEditSubject();
    }
  }

  closeSendQuotePanel() {
    this.showSendQuote = false;
  }

  onSendQuotePanel(sendQuoteModel: MantaEmailRequestModel) {
    //sendQuoteModel.summaryView = this.takeoffSummaryModel;
    //this.summaryFacade.sendQuoteRequest(sendQuoteModel);
    //// Maybe we should listen to success and add a spinner?
    this.closeSendQuotePanel();

    this.sendQuoteComponent.submitQuoteForm.resetForm(); // Reset validation on the form
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
