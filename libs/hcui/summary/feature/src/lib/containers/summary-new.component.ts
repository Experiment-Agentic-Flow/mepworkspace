import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemSummaryService,
  MantaEmailRequestModel,
  QuoteCreateRequestModel,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { map, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss'],
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(SummaryHeaderComponent, { static: true }) header: SummaryHeaderComponent;

  alive = true;
  selectedItemIds: string[][] = [];
  public isQuotePanelVisible = false;
  public newQuoteModel: MantaEmailRequestModel;

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private lineItemSummaryService: EstimateLineItemSummaryService
  ) {}

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
  }

  onEmptyValueChange(property: keyof EstimateLineItem) {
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
    this.header.disableDownloadBomButton = e === null || e === 0;
  }

  onSendQuote(e) {
    this.showSendGroupPanel();
  }

  onSelectionChanges(selectedRows: any) {
    this.selectedItemIds = selectedRows.map((row) => row.id);
  }

  showSendGroupPanel() {
    if (!this.isQuotePanelVisible) {
      this.initializeNewQuoteModel();
      this.isQuotePanelVisible = true;
    }
  }

  closeSendQuotePanel() {
    this.isQuotePanelVisible = false;
  }

  onSendQuotePanel(sendQuoteModel: MantaEmailRequestModel) {
    this.createAndSendQuoteRequest(sendQuoteModel);
    this.closeSendQuotePanel();
  }

  private createAndSendQuoteRequest(sendQuoteModel) {
    // Flatten the selected item Ids into a single array
    const itemIds: string[] = [];
    this.selectedItemIds.forEach((ids) => ids.forEach((id) => itemIds.push(id)));

    combineLatest([this.stateService.selectedCustomer$, this.stateService.selectedEstimate$])
      .pipe(
        take(1),
        map(([customer, estimate]) => {
          const createQuoteModel: QuoteCreateRequestModel = {
            attachments: sendQuoteModel.attachments,
            customerName: customer.accountName,
            dueDate: estimate.dueDate,
            estimateId: estimate.id,
            estimateLineItemIds: itemIds,
            estimateName: estimate.name,
            estimateNumber: estimate.estimateid,
            fromAddress: sendQuoteModel.fromAddress,
            fromName: sendQuoteModel.fromName,
            htmlContent: sendQuoteModel.htmlContent,
            quoteName: sendQuoteModel.subject,
            suppliers: sendQuoteModel.vendors.map(vendor => ({supplierName: vendor.vendorName, supplierEmail: vendor.vendorEmail})),
          };
          return createQuoteModel;
        }),
        switchMap((quoteCreateRequest) => this.lineItemSummaryService.createAndSendQuote(quoteCreateRequest))
      )
      .subscribe();
  }

  private initializeNewQuoteModel() {
    this.stateService.sessionToken$
      .pipe(
        take(1),
        map((user) => {
          return <MantaEmailRequestModel>{
            subject: '',
            fromName: user.name,
            fromAddress: user.email,
            vendors: [{ vendorName: '', vendorEmail: '' }],
            textContent: null,
            htmlContent: null,
            attachments: [],
          };
        })
      )
      .subscribe((quoteModel) => {
        this.newQuoteModel = quoteModel;
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
