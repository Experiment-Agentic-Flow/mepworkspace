import { Injectable } from '@angular/core';
import {
  EstimateLineItemSummaryService,
  MantaEmailRequestModel,
  QuoteCreateRequestModel,
  StateService,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { combineLatest, concatMap, map, Observable, take } from 'rxjs';

@Injectable()
export class SummaryGridQuotesService {
  constructor(
    private stateService: StateService,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService
  ) {}

  initializeNewQuoteModel(): Observable<MantaEmailRequestModel> {
    return this.stateService.sessionToken$.pipe(
      take(1),
      map((user) => {
        return <MantaEmailRequestModel>{
          subject: '',
          fromName: user.name,
          fromAddress: user.email,
          vendors: [{ vendorName: '', vendorEmail: '' }],
          htmlContent: null,
          attachments: [],
        };
      })
    );
  }

  createAndSendQuote(itemIds: string[], sendQuoteModel: any): Observable<string> {
    return combineLatest([this.stateService.customer$, this.stateService.selectedEstimate$]).pipe(
      take(1),
      map(([customer, estimate]) => {
        const createQuoteModel: QuoteCreateRequestModel = {
          attachments: sendQuoteModel.attachments,
          customerName: customer.accountName,
          isSplitPriceLabourUnitEnabled: true,
          estimateId: estimate.id,
          estimateLineItemIds: itemIds,
          estimateName: estimate.name,
          estimateNumber: estimate.estimateid,
          fromAddress: sendQuoteModel.fromAddress,
          fromName: sendQuoteModel.fromName,
          htmlContent: sendQuoteModel.htmlContent,
          quoteName: sendQuoteModel.subject,
          suppliers: sendQuoteModel.vendors.map((vendor) => ({
            supplierName: vendor.vendorName,
            supplierEmail: vendor.vendorEmail,
          })),
        };
        return createQuoteModel;
      }),
      concatMap((quoteCreateRequest) => this.estimateLineItemSummaryService.createAndSendQuote(quoteCreateRequest))
    );
  }
}
