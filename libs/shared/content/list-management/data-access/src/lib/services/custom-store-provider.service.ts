import { Injectable } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import CustomStore from 'devextreme/data/custom_store';
import { Observable, Observer } from 'rxjs';
import { filter, map, raceWith, take, tap } from 'rxjs/operators';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';
import { ContextFacade } from '../+state/context/context.facade';

@Injectable()
export class CustomStoreProviderService {
  private cachedItems: ContentListItem[] = [];
  constructor(
    private listItemFacade: ContentListItemFacade,
    private contextFacade: ContextFacade
  ) {}

  createCustomStore(listIdResolver: () => string, orderByResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newItem: ResolvedListItem) => {
        this.listItemFacade.itemCreated(newItem);
        const success$ = this.listItemFacade.itemCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.listItemFacade.itemCreatedFailure$.pipe(filter((failure) => failure.item === newItem));

        return this.convertToPromise(success$, failure$);
      },
      update: (key, values: Partial<ContentListItem>) => {
        const listId = this.cachedItems.find((item) => item.id === key)?.listId;
        this.listItemFacade.itemUpdated(listId, key, values);
        const success$ = this.listItemFacade.itemUpdatedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemUpdatedFailure$.pipe(filter((itemId) => itemId === key));
        return this.convertToPromise(success$, failure$);
      },
      load: () => {
        const orderBy = orderByResolver();
        if (this.contextFacade.isSanitizedContentShown()) {
          this.contextFacade.showSanitizedContent();
        } else {
          const listId = listIdResolver();
          this.listItemFacade.loadListItems(listId, orderBy);
        }

        const success$ = this.listItemFacade.itemsLoadedSuccess$.pipe(
          filter((items) => !!items),
          tap((items) => (this.cachedItems = items)),
          map((items) => ({ data: items, totalCount: items.length }))
        );
        const failure$ = this.listItemFacade.itemsLoadedFailure$.pipe(
          tap(() => (this.cachedItems = [])),
          map(() => {
            return { data: [], totalCount: 0 };
          })
        );
        return this.convertToPromise(success$, failure$);
      },
      remove: (key) => {
        const listId = this.cachedItems.find((item) => item.id === key)?.listId;
        this.listItemFacade.itemDeleted(listId, key);
        const success$ = this.listItemFacade.itemDeletedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemDeletedFailure$.pipe(filter((itemId) => itemId === key));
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
