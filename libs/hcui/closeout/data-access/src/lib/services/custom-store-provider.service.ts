import { Injectable } from '@angular/core';
import CustomStore from 'devextreme/data/custom_store';
import { Observable, Observer, of } from 'rxjs';
import { filter, map, raceWith, take, tap } from 'rxjs/operators';
import { CloseoutQuote } from '../models';
import { CloseoutFacade } from '../+state/closeout.facade';

@Injectable()
export class CustomStoreProviderService {
  public cachedItems: CloseoutQuote[] = [];

  constructor(
    private closeoutFacade: CloseoutFacade,
  ) {}

  createCustomStore(estimateId: string): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newQuote: CloseoutQuote) => {
        this.closeoutFacade.quoteCreated(newQuote);
        const success$ = this.closeoutFacade.quoteCreatedSuccess$.pipe(filter((quote) => !!quote));
        const failure$ = this.closeoutFacade.quoteCreatedFailure$.pipe(filter((failure) => failure === newQuote));

        return this.convertToPromise(success$, failure$);
      },
      update: (key, values: Partial<CloseoutQuote>) => {
        const quoteToUpdate = this.cachedItems.find((quote) => quote.id === key);

        const updateQuoteId = quoteToUpdate ? quoteToUpdate.id : null;
        if(values.cost) {
          quoteToUpdate.cost = values.cost; // Updates on front end immediately
          this.closeoutFacade.updateQuoteCost(estimateId, updateQuoteId, values.cost);
        }

        // Add update functionality in follow up ticket
        const success$ = of(quoteToUpdate);
        const failure$ = of(false);
        return this.convertToPromise(success$, failure$);
      },
      load: (loadOptions) => {
        this.closeoutFacade.loadQuotes(estimateId);

        const success$ = this.closeoutFacade.quoteLoadedSuccess$.pipe(
          map((quotes) => {
            if (!quotes) {
              this.cachedItems = [];
              return { data: [], totalCount: 0 };
            }
            this.cachedItems = quotes;
            return { data: quotes, totalCount: quotes.length };
          })
        );
        const failure$ = this.closeoutFacade.quoteLoadedFailure$.pipe(
          tap(() => (this.cachedItems = [])),
          map(() => {
            return { data: [], totalCount: 0 };
          })
        );
        return this.convertToPromise(success$, failure$);
      },
      remove: (key) => {
        // Add delete functionality HON-32002
        const success$ = of(true);
        const failure$ = of(false);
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
