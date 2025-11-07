import { Injectable } from '@angular/core';
import CustomStore from 'devextreme/data/custom_store';
import { Observable, Observer, of } from 'rxjs';
import { filter, map, raceWith, take, tap } from 'rxjs/operators';
import { CloseoutQuote } from '../models';
import { CloseoutQuotesFacade } from '../+state/closeout-quotes/closeout-quotes.facade';
import { Guid } from 'guid-typescript';

@Injectable()
export class CustomStoreProviderService {
  public cachedItems: CloseoutQuote[] = [];

  constructor(
    private closeoutQuotesFacade: CloseoutQuotesFacade,
  ) {}

  createCustomStore(estimateId: string): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newQuote: CloseoutQuote) => {
        newQuote.id = Guid.create().toString();
        this.closeoutQuotesFacade.quoteCreated(newQuote);
        const success$ = this.closeoutQuotesFacade.quoteCreatedSuccess$.pipe(filter((quote) => !!quote));
        const failure$ = this.closeoutQuotesFacade.quoteCreatedFailure$.pipe(filter((quote) => quote.quoteId === newQuote.id));

        return this.convertToPromise(success$, failure$);
      },
      update: (key: string, values: Partial<CloseoutQuote>) => {
        if (key && values.cost !== undefined) {
          this.closeoutQuotesFacade.updateQuoteCost(estimateId, key, values.cost);
        }

        if (key && values.tax !== undefined) {
          if (values.tax === null) values.tax = 0;
          this.closeoutQuotesFacade.updateQuoteTax(estimateId, key, values.tax);
        }
        
        if (key && values.markup !== undefined) {
          if (values.markup === null) values.markup = 0;
          this.closeoutQuotesFacade.updateQuoteMarkup(estimateId, key, values.markup);
        }

        if (key && values.overhead !== undefined) {
          if (values.overhead === null) values.overhead = 0;
          this.closeoutQuotesFacade.updateQuoteOverhead(estimateId, key, values.overhead);
        }

        if (key && (values.costAdjPercent !== undefined || values.costAdjAmount !== undefined)) {
          if (values.costAdjPercent === null) values.costAdjPercent = 0;
          if (values.costAdjAmount === null) values.costAdjAmount = 0;

          this.closeoutQuotesFacade.updateQuoteCostAdjustment(
            estimateId,
            key,
            values.costAdjPercent,
            values.costAdjAmount
          );
        }

        if (key && (values.description !== undefined || values.supplier !== undefined)) {
          this.closeoutQuotesFacade.updateQuotesDetails(
            key,
            values.description,
            values.supplier
          );
        }

        const success$ = of({ 'id': key, ...values }); // Update immediately new values (without calcs) in UI
        const failure$ = this.closeoutQuotesFacade.quoteUpdatedFailure$.pipe(filter((quote) => quote.quoteId === key));
        return this.convertToPromise(success$, failure$);
      },
      load: (loadOptions) => {
        this.closeoutQuotesFacade.loadQuotes(estimateId);

        const success$ = this.closeoutQuotesFacade.quoteLoadedSuccess$.pipe(
          map((quotes) => {
            if (!quotes) {
              this.cachedItems = [];
              return [];
            }
            this.cachedItems = quotes;
            quotes.sort((a, b) => (a.createdDate && b.createdDate) ? (new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()) : 0);
            return quotes;
          })
        );
        const failure$ = this.closeoutQuotesFacade.quoteLoadedFailure$.pipe(
          tap(() => (this.cachedItems = [])),
          map(() => {
            return [];
          })
        );
        return this.convertToPromise(success$, failure$);
      },
      remove: (key) => {
        this.closeoutQuotesFacade.quoteDeleted(estimateId, key);
        const success$ = this.closeoutQuotesFacade.quoteDeletedSuccess$.pipe(filter((quote) => quote.quoteId === key));
        const failure$ = this.closeoutQuotesFacade.quoteDeletedFailure$.pipe(filter((quote) => quote.quoteId === key));
        return this.convertToPromise(success$, failure$);
      },
    });

    return dataSource;
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise<any>((resolve, reject) => {
      const observer: Observer<any> = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }
}
