import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CloseoutQuote, CloseoutQuoteResponse } from '../models/index';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';

@Injectable({
  providedIn: 'root',
})
export class CloseoutQuotesService {
  constructor(
    @Inject(CLOSEOUT_CONFIG_BASE_URI) private closeoutBaseUri,
    private httpClient: HttpClient
  ) {}

  //BEGIN QUOTES
  getQuotes(estimateId): Observable<CloseoutQuoteResponse[]> {
    return this.httpClient.get<CloseoutQuoteResponse[]>(this.closeoutBaseUri + '/quotes/' + estimateId);
  }

  createQuote(quote: CloseoutQuote): Observable<CloseoutQuoteResponse> {
    return this.httpClient.post<CloseoutQuoteResponse>(this.closeoutBaseUri + '/quotes', quote);
  }

  /**
   * Updates the cost for a quote.
   * @param quoteId The id of the quote to update
   * @param cost The new cost value
   */
  updateQuoteCost(estimateId: string, quoteId: string, cost: number): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/quote`, {
      EstimateId: estimateId,
      Id: quoteId,
      Cost: cost,
    });
  }

  /**
   * Updates the cost adjustment for a quote.
   * @param quoteId The id of the quote to update
   * @param costAdjPercent The new cost adjustment percentage
   * @param costAdjAmount The new cost adjustment amount
   */
  updateQuoteCostAdjustment(
    estimateId: string,
    quoteId: string,
    costAdjPercent?: number,
    costAdjAmount?: number
  ): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/quote`, {
      EstimateId: estimateId,
      Id: quoteId,
      CostAdjPercent: costAdjPercent,
      CostAdjAmount: costAdjAmount,
    });
  }

  /**
   * Updates the tax for a quote.
   * @param quoteId The id of the quote to update
   * @param tax The new tax value
   */
  updateQuoteTax(estimateId: string, quoteId: string, tax: number): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/quote`, {
      EstimateId: estimateId,
      Id: quoteId,
      Tax: tax,
    });
  }

  /**
   * Updates the markup for a quote.
   * @param quoteId The id of the quote to update
   * @param markup The new markup value
   */
  updateQuoteMarkup(estimateId: string, quoteId: string, markup: number): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/quote`, {
      EstimateId: estimateId,
      Id: quoteId,
      Markup: markup,
    });
  }

  /**
   * Updates the markup for a quote.
   * @param quoteId The id of the quote to update
   * @param overhead The new overhead value
   */
  updateQuoteOverhead(estimateId: string, quoteId: string, overhead: number): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/quote`, {
      EstimateId: estimateId,
      Id: quoteId,
      Overhead: overhead,
    });
  }

  updateQuoteDetails(quoteId: string, description: string, supplier: string): Observable<CloseoutQuote> {
    return this.httpClient.patch<CloseoutQuote>(`${this.closeoutBaseUri}/quotes/details`, {
      Id: quoteId,
      Description: description,
      Supplier: supplier,
    });
  }

  deleteQuote(estimateId: string, quoteId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.closeoutBaseUri}/quotes/${estimateId}/${quoteId}`);
  }
}
