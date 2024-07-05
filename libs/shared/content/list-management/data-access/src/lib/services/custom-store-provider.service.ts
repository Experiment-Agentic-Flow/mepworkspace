import { Injectable } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import CustomStore from 'devextreme/data/custom_store';
import { Observable, Observer } from 'rxjs';
import { filter, map, raceWith, take } from 'rxjs/operators';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';

@Injectable()
export class CustomStoreProviderService {
  constructor(private listItemFacade: ContentListItemFacade) {}

  createCustomStore(listIdResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newItem: ResolvedListItem) => {
        this.listItemFacade.itemCreated(newItem);
        const success$ = this.listItemFacade.itemCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.listItemFacade.itemCreatedFailure$.pipe(filter((failure) => failure.item === newItem));

        return this.convertToPromise(success$, failure$);
      },
      update: (key, values: Partial<ContentListItem>) => {
        this.listItemFacade.itemUpdated(key, values);
        const success$ = this.listItemFacade.itemUpdatedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemUpdatedFailure$.pipe(filter((itemId) => itemId === key));
        return this.convertToPromise(success$, failure$);
      },
      load: (loadOptions) => {
        const listId = listIdResolver();
        this.listItemFacade.loadListItems(listId);
        const success$ = this.listItemFacade.itemsLoadedSuccess$.pipe(
          filter((items) => !!items),
          map((items) => (
            {
              //Backwards compatibility for items that do not have labor2Hours or labor3Hours
              data: items.map(
                item => {
                  if (!item?.itemProps?.labor2Hours) {
                    item.itemProps.labor2Hours = 0;
                  }
                  if (!item?.itemProps?.labor3Hours) {
                    item.itemProps.labor3Hours = 0;
                  } return item;
                }
              ), totalCount: items.length
            }))
        );
        const failure$ = this.listItemFacade.itemsLoadedFailure$.pipe(
          filter((key) => key === listId),
          map(() => {
            return { data: [], totalCount: 0 };
          })
        );
        return this.convertToPromise(success$, failure$);
      },
    });
    return dataSource;
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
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
