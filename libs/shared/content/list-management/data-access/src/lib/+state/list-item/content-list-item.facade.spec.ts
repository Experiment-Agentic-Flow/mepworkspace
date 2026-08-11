import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ListItemActions from './content-list-item.actions';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentListItemFacade } from './content-list-item.facade';

describe('ContentListItemFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListItemFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('Item Created', () => {
    it('should dispatch an itemCreated action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContentListItemFacade);
      const newItem = { description: 'item' } as any;

      // Act
      subject.itemCreated(newItem);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ListItemActions.itemCreated({ item: newItem }));
    });

    it('should expose a success stream that emits the item that was successfully created', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const createdItem = { id: 'id' } as any;
      subject.itemCreatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemCreatedSuccess({ item: createdItem }));

      // Assert
      expect(emits[0]).toEqual(createdItem);
    });

    it('should expose a failure stream that emits the item that failed to be created', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const failedItem = { description: 'failed-item' } as any;
      subject.itemCreatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemCreatedFailure({ item: failedItem }));

      // Assert
      expect(emits[0]).toEqual({ item: failedItem });
    });
  });

  describe('Item Updated', () => {
    it('should dispatch an itemUpdated action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContentListItemFacade);
      const updates = { description: 'item', itemProps: { propA: 'propA' } } as any;
      const itemId = 'item-id';
      const listId = 'list-id';

      // Act
      subject.itemUpdated(listId, itemId, updates);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ListItemActions.itemUpdated({ listId, itemId, updates }));
    });

    it('should expose a success stream that emits the id of the item that was successfully updated', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const updatedItemId = 'id';
      subject.itemUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemUpdatedSuccess({ itemId: updatedItemId }));

      // Assert
      expect(emits[0]).toEqual(updatedItemId);
    });

    it('should expose a failure stream that emits the id of the item that failed to be updated', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemUpdatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemUpdatedFailure({ itemId: 'failed-item-id' }));

      // Assert
      expect(emits[0]).toEqual('failed-item-id');
    });

    it('should expose a success stream for the item that was successfully updated with new list id', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemListIdUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemListIdUpdatedSuccess());

      // Assert
      expect(emits.length).toEqual(1);
    });

    it('should expose a failure stream for the item that failed to be updated with new list id', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemListIdUpdatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemListIdUpdatedFailure());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('addItemSuccess$', () => {
    it('should emit when an item was successfully added', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];

      subject.itemAddedSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ListItemActions.itemAddedToListSuccess({ item: {} as any }));

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('addItemFailure$', () => {
    it('should emit when an item failed to be added', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];

      subject.itemAddedFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ListItemActions.itemAddedToListFailure());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('itemSelectedToAdd', () => {
    it('should dispatch an action containing the item provider and item id ', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(ContentListItemFacade);

      subject.itemSelectedToAdd('provider', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        ListItemActions.itemSelectedToAdd({ itemProvider: 'provider', itemId: 'item-id' })
      );
    });
  });

  describe('itemDeleted', () => {
    it('should dispatch an action containing the list id and item id', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(ContentListItemFacade);

      subject.itemDeleted('list-id', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        ListItemActions.itemDeleted({
          listId: 'list-id',
          itemId: 'item-id',
        })
      );
    });

    it('should expose a success stream that emits the id of the item that was successfully deleted', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const deletedItemId = 'id';
      subject.itemDeletedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemDeletedSuccess({ itemId: deletedItemId }));

      // Assert
      expect(emits[0]).toEqual(deletedItemId);
    });

    it('should expose a failure stream that emits the id of the item that failed to be deleted', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemDeletedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemDeletedFailure({ itemId: 'failed-item-id' }));

      // Assert
      expect(emits[0]).toEqual('failed-item-id');
    });
  });

  describe('loadListItems', () => {
    it('should dispatch an action containing the list id', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(ContentListItemFacade);

      subject.loadListItems('list-id');

      expect(dispatchSpy).toHaveBeenCalledWith(ListItemActions.loadItems({ listId: 'list-id' }));
    });

    it('should expose a success stream that emits the items have successfully loaded', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const loadedItems = [{ id: 'id' }] as any;
      subject.itemsLoadedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.loadItemsSuccess({ items: loadedItems }));

      // Assert
      expect(emits[0]).toEqual(loadedItems);
    });
  });

  describe('loadSanitizedItems', () => {
    it('should dispatch an action containing pageNumber and pageSize', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(ContentListItemFacade);

      subject.loadSanitizedItems(2, 20);

      expect(dispatchSpy).toHaveBeenCalledWith(ListItemActions.loadSanitizedItems({ pageNumber: 2, pageSize: 20 }));
    });

    it('should expose a success stream that emits items and total count', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const loadedItems = [{ id: 'id' }] as any;
      subject.sanitizedItemsLoadedSuccess$.subscribe((action) => emits.push(action));

      actions$.next(ListItemActions.loadSanitizedItemsSuccess({ items: loadedItems, totalCount: 12 }));

      expect(emits[0]).toEqual({ items: loadedItems, totalCount: 12 });
    });

    it('should expose a failure stream for sanitized loading failures', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.sanitizedItemsLoadedFailure$.subscribe((action) => emits.push(action));

      actions$.next(ListItemActions.loadSanitizedItemsFailure());

      expect(emits.length).toEqual(1);
    });
  });

  describe('moveListItem', () => {
    it('should dispatch an action containing the item id, lower bound id and upper bound id ', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(ContentListItemFacade);

      subject.moveListItem('item-id', 'lower-bound-id', 'upper-bound-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        ListItemActions.moveListItem({
          itemId: 'item-id',
          lowerBoundId: 'lower-bound-id',
          upperBoundId: 'upper-bound-id',
        })
      );
    });

    it('should expose a success stream that emits the item that was successfully moved', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemMovedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.moveListItemSuccess());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });
});
