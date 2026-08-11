import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import * as ContentListSelectors from '../list/content-list.selectors';
import * as ContextSelectors from '../context/context.selectors';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as ListItemActions from './content-list-item.actions';
import * as ListsActions from '../list/content-list.actions';
import { ContentListItemEffects } from './content-list-item.effects';
import * as ContextActions from '../context/context.actions';

describe('ContentListItemEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const resolverProviderMock = MockService(ListItemResolverProvider, {
      getCurrentResolver: () => ({ scope: '', resolveSearchItem: () => of() }),
    });

    TestBed.configureTestingModule({
      providers: [
        ContentListItemEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: ListItemResolverProvider, useFactory: () => resolverProviderMock },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('Item Created', () => {
    let newItem: ResolvedListItem;
    beforeEach(() => {
      newItem = {
        description: 'description',
        source: 'source',
        sourceIdentifier: 'identifier',
        itemProps: { propA: 'prop-a' },
      };
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: '' } as any);
    });

    it('should make a request to save the created item into the currently selected list', () => {
      const selectedListId = 'selected-list-id';
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: selectedListId } as any);

      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'addItemToList').mockReturnValue(of({} as any));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemCreated$.subscribe();

      // Act
      actions$.next(ListItemActions.itemCreated({ item: newItem }));

      // Assert
      expect(listManagementService.addItemToList).toHaveBeenCalledWith(selectedListId, newItem);
    });

    it('should dispatch a failure action when the created item failed to be added to the list', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'addItemToList').mockReturnValue(throwError(() => 'failed'));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemCreated$.subscribe((action) => emits.push(action));
      const emits = [];

      // Act
      actions$.next(ListItemActions.itemCreated({ item: newItem }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemCreatedFailure({ item: newItem }));
    });

    it('should dispatch a success action with the item that successfully added to the list', () => {
      const savedItem = { ...newItem, id: 'id', listId: 'list-id' };

      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'addItemToList').mockReturnValue(of(savedItem));
      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.itemCreated$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemCreated({ item: newItem }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemCreatedSuccess({ item: savedItem }));
    });
  });

  describe('Item Updated', () => {
    let updates: Partial<ContentListItem>;
    beforeEach(() => {
      updates = {
        description: 'description',
        itemProps: { propA: 'prop-a-value' },
      };
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: '' } as any);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
    });

    it('should make a request to save the updated item', () => {
      const selectedListId = 'selected-list-id';
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(of({} as any));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemUpdated$.subscribe();

      // Act
      actions$.next(ListItemActions.itemUpdated({ listId: selectedListId, itemId: 'item-id', updates: updates }));

      // Assert
      expect(listManagementService.updateItem).toHaveBeenCalledWith(selectedListId, 'item-id', updates);
    });

    it('should dispatch a failure action when the item failed to be updated', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(throwError(() => 'failed'));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemUpdated$.subscribe((action) => emits.push(action));
      const emits = [];

      // Act
      actions$.next(ListItemActions.itemUpdated({ listId: 'list-id-1', itemId: 'item-id', updates: updates }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemUpdatedFailure({ itemId: 'item-id' }));
    });

    it('should dispatch a success action with the id of the item that was successfully updated', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(of({} as any));
      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.itemUpdated$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemUpdated({ listId: 'list-id-1', itemId: 'item-id', updates: updates }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemUpdatedSuccess({ itemId: 'item-id' }));
    });

    it('should dispatch a failure action when the item list id failed to be updated', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(throwError(() => 'failed'));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemUpdated$.subscribe((action) => emits.push(action));
      const emits = [];
      const updatesInludingListId = {
        listId: 'new list id',
      };

      // Act
      actions$.next(
        ListItemActions.itemUpdated({ listId: 'list-id-1', itemId: 'item-id', updates: updatesInludingListId })
      );

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemListIdUpdatedFailure());
    });

    it('should dispatch a success action when item list id that was successfully updated', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(of({} as any));
      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.itemUpdated$.subscribe((action) => emits.push(action));
      const updatesInludingListId = {
        listId: 'new list id',
      };

      // Act
      actions$.next(
        ListItemActions.itemUpdated({ listId: 'list-id-1', itemId: 'item-id', updates: updatesInludingListId })
      );

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemListIdUpdatedSuccess());
    });
  });

  describe('resolveListItem', () => {
    it('should dispatch a success action with the resolved list item when resolved successfully', () => {
      const resolvedItem = { description: 'description' } as any;
      const resolverProvider = TestBed.inject(ListItemResolverProvider);
      const resolverMock = { scope: '', resolveSearchItem: jest.fn(() => of(resolvedItem)) };
      jest.spyOn(resolverProvider, 'getCurrentResolver').mockReturnValue(resolverMock);
      const subject = TestBed.inject(ContentListItemEffects);

      // Act
      actions$ = hot('-a', {
        a: ListItemActions.itemSelectedToAdd({
          itemProvider: 'provider',
          itemId: 'item-id',
        }),
      }) as any;

      // Assert
      expect(subject.resolveListItem$).toBeObservable(
        hot('-a', {
          a: ListItemActions.itemResolveSuccess({
            item: resolvedItem,
          }),
        })
      );
      expect(resolverMock.resolveSearchItem).toHaveBeenCalledWith('provider', 'item-id');
    });

    it('should dispatch a failure action when an error occurred while resolving the item', () => {
      const resolverProvider = TestBed.inject(ListItemResolverProvider);
      const resolverMock = {
        scope: '',
        resolveSearchItem: jest.fn(() => throwError(() => new Error('error resolving'))),
      };
      jest.spyOn(resolverProvider, 'getCurrentResolver').mockReturnValue(resolverMock);

      const subject = TestBed.inject(ContentListItemEffects);

      // Act
      actions$ = hot('-a', {
        a: ListItemActions.itemSelectedToAdd({
          itemProvider: 'provider',
          itemId: 'item-id',
        }),
      }) as any;

      // Assert
      expect(subject.resolveListItem$).toBeObservable(
        hot('-(a|)', {
          a: ListItemActions.itemResolveFailure(),
        })
      );
    });

    it('should dispatch a failure action when no item was resolved', () => {
      const resolverProvider = TestBed.inject(ListItemResolverProvider);
      const resolverMock = { scope: '', resolveSearchItem: jest.fn(() => of(null)) };
      jest.spyOn(resolverProvider, 'getCurrentResolver').mockReturnValue(resolverMock);

      const subject = TestBed.inject(ContentListItemEffects);

      // Act
      actions$ = hot('-a', {
        a: ListItemActions.itemSelectedToAdd({
          itemProvider: 'provider',
          itemId: 'item-id',
        }),
      }) as any;

      // Assert
      expect(subject.resolveListItem$).toBeObservable(
        hot('-a', {
          a: ListItemActions.itemResolveFailure(),
        })
      );
    });
  });

  describe('addItemToList', () => {
    it('should dispatch a success action when the resolved item was successfully added to the selected list', () => {
      const resolvedItem: ResolvedListItem = {
        description: 'description',
        source: 'source',
        sourceIdentifier: 'identifier',
        itemProps: { propA: 'prop-a' },
      };
      const addedItem: ContentListItem = {
        id: 'id',
        listId: 'list-id',
        ...resolvedItem,
      };

      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: 'list-id' } as any);

      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'addItemToList').mockReturnValue(of(addedItem));
      const subject = TestBed.inject(ContentListItemEffects);

      // Act
      actions$ = hot('-a', {
        a: ListItemActions.itemResolveSuccess({ item: resolvedItem }),
      }) as any;

      // Assert
      expect(subject.addItemToList$).toBeObservable(
        hot('-a', { a: ListItemActions.itemAddedToListSuccess({ item: addedItem }) })
      );
      expect(listManagementService.addItemToList).toHaveBeenCalledWith('list-id', resolvedItem);
    });

    it('should dispatch a failure action when the resolved item failed to be added to the list', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest
        .spyOn(listManagementService, 'addItemToList')
        .mockImplementation(() => throwError(() => new Error('error adding')));

      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: 'list-id' } as any);

      const subject = TestBed.inject(ContentListItemEffects);

      // Act
      actions$ = hot('-a', {
        a: ListItemActions.itemResolveSuccess({ item: {} as any }),
      }) as any;

      // Assert
      expect(subject.addItemToList$).toBeObservable(hot('-(a)', { a: ListItemActions.itemAddedToListFailure() }));
    });
  });

  describe('itemDeleted$', () => {
    it('should dispatch an action to itemDeletedSuccess after success deleting item', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteItem').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ListItemActions.itemDeleted({
          listId: '1234',
          itemId: '2345',
        }),
      }) as any;

      expect(subject.itemDeleted$).toBeObservable(
        hot('-a', {
          a: ListItemActions.itemDeletedSuccess({ itemId: '2345' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to itemDeletedFailure when there has been error deleting item', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'deleteItem').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ListItemActions.itemDeleted({
          listId: '1234',
          itemId: '2345',
        }),
      }) as any;

      expect(subject.itemDeleted$).toBeObservable(
        hot('-a', { a: ListItemActions.itemDeletedFailure({ itemId: '2345' }) })
      );
    });
  });

  describe('loadItems$', () => {
    it('should dispatch an action to loadItemsSuccess when loading items is successful', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);

      const contentListManagementServiceResponse = cold('a', { a: [{ id: '1', listId: '1234' }] });
      const serviceSpy = jest.spyOn(serviceStub, 'loadListItems').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ListItemActions.loadItems({
          listId: '1234',
        }),
      }) as any;

      expect(subject.loadItems$).toBeObservable(
        hot('-a', {
          a: ListItemActions.loadItemsSuccess({
            items: [{ id: '1', listId: '1234' } as ContentListItem],
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadItemsSuccess when loading items is successful with ordered content', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, true);

      const contentListManagementServiceResponse = cold('a', { a: [{ id: '1', listId: '1234' }] });
      const serviceSpy = jest.spyOn(serviceStub, 'loadListItems').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ListItemActions.loadItems({
          listId: '1234',
        }),
      }) as any;

      expect(subject.loadItems$).toBeObservable(
        hot('-a', {
          a: ListItemActions.loadItemsSuccess({
            items: [{ id: '1', listId: '1234' } as ContentListItem],
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith('1234', [], 'orderKey');
    });

    it('should dispatch an action to loadItemsFailure when there has been error loading items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadListItems').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ListItemActions.loadItems({
          listId: '1234',
        }),
      }) as any;

      expect(subject.loadItems$).toBeObservable(hot('-a', { a: ListItemActions.loadItemsFailure() }));
    });
  });

  describe('loadPaginatedSanitizedItems$', () => {
    it('should dispatch a sanitized success action when paginated loading succeeds', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const expectedResponse = {
        data: [{ id: '1', listId: '1234' }] as ContentListItem[],
        totalCount: 101,
        pageNumber: 2,
        pageSize: 50,
      };
      jest.spyOn(serviceStub, 'loadSanitizedListItems').mockReturnValue(of(expectedResponse as any));

      const emits = [];
      subject.loadPaginatedSanitizedItems$.subscribe((action) => emits.push(action));
      actions$.next(ListItemActions.loadSanitizedItems({ pageNumber: 2, pageSize: 50 }));

      expect(serviceStub.loadSanitizedListItems).toHaveBeenCalledWith(2, 50);
      expect(emits[0]).toEqual(
        ListItemActions.loadSanitizedItemsSuccess({
          items: expectedResponse.data,
          totalCount: expectedResponse.totalCount,
        })
      );
    });

    it('should dispatch a sanitized failure action when paginated loading fails', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      jest.spyOn(serviceStub, 'loadSanitizedListItems').mockReturnValue(throwError(() => new Error('error')));

      const emits = [];
      subject.loadPaginatedSanitizedItems$.subscribe((action) => emits.push(action));
      actions$.next(ListItemActions.loadSanitizedItems({ pageNumber: 1, pageSize: 20 }));

      expect(emits[0]).toEqual(ListItemActions.loadSanitizedItemsFailure());
    });
  });

  describe('sanitizedItemsCount$', () => {
    it('should dispatch an action to sanitizedItemsCountSuccess when count retrieved successfully', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);

      jest.spyOn(serviceStub, 'sanitizedItemsCount').mockReturnValue(of(5));

      const emits = [];
      subject.sanitizedItemsCount$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListsActions.loadLists({ categories: [], entityId: undefined }));

      // Assert
      expect(serviceStub.sanitizedItemsCount).toHaveBeenCalledWith(['Favorites', 'Electrical']);
      expect(emits[0]).toEqual(ListItemActions.sanitizedItemsCountSuccess({ sanitizedCount: 5 }));
    });

    it('should dispatch an action to sanitizedItemsCountFailure when there was an error retrieving count', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Category1', 'Category2']);
      jest.spyOn(serviceStub, 'sanitizedItemsCount').mockReturnValue(throwError(() => new Error('error')));

      const emits = [];
      subject.sanitizedItemsCount$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListsActions.loadLists({ categories: [], entityId: undefined }));

      // Asert
      expect(emits[0]).toEqual(ListItemActions.sanitizedItemsCountFailure());
    });
  });

  describe('acceptAllSanitizedItems$', () => {
    it('should dispatch success action when accept all sanitized items got success', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Category1', 'Category2']);
      const serviceStub = TestBed.inject(ContentListManagementService);
      jest.spyOn(serviceStub, 'acceptAllSanitizedItems').mockReturnValue(of(true));

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.acceptAllSanitizedItems$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ContextActions.acceptAllSanitizedItems());

      // Assert
      expect(emits[0]).toEqual(ContextActions.acceptAllSanitizedItemsSuccess());
      expect(serviceStub.acceptAllSanitizedItems).toHaveBeenCalledWith(['Category1', 'Category2']);
    });

    it('should dispatch failure action when accept all sanitized items got failed', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Category1', 'Category2']);
      const serviceStub = TestBed.inject(ContentListManagementService);
      jest.spyOn(serviceStub, 'acceptAllSanitizedItems').mockReturnValue(of(false));

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.acceptAllSanitizedItems$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ContextActions.acceptAllSanitizedItems());

      // Assert
      expect(emits[0]).toEqual(ContextActions.acceptAllSanitizedItemsFailure());
    });

    it('should dispatch failure action when accept all sanitized items throws error', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Category1', 'Category2']);
      const serviceStub = TestBed.inject(ContentListManagementService);
      jest.spyOn(serviceStub, 'acceptAllSanitizedItems').mockReturnValue(throwError(() => new Error('error')));

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.acceptAllSanitizedItems$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ContextActions.acceptAllSanitizedItems());

      // Assert
      expect(emits[0]).toEqual(ContextActions.acceptAllSanitizedItemsFailure());
    });
  });

  describe('acceptAllSanitizedItemsSuccess$', () => {
    it('should clear sanitized items view when accept all sanitized items got success', () => {
      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.acceptAllSanitizedItemsSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ContextActions.acceptAllSanitizedItemsSuccess());

      // Assert
      expect(emits[0]).toEqual(ContextActions.clearSanitizedView());
    });
  });

  describe('sanitizedItemsCountSuccess$', () => {
    it('should clear sanitized items view when no sanitized items count ', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, true);

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.sanitizedItemsCountSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.sanitizedItemsCountSuccess({ sanitizedCount: 0 }));

      // Assert
      expect(emits[0]).toEqual(ContextActions.clearSanitizedView());
    });
  });

  describe('moveListItem$', () => {
    it('should dispatch success action when moveListItem got success', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      jest.spyOn(serviceStub, 'moveListItem').mockReturnValue(of(null));

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.moveListItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.moveListItem({ itemId: '1', lowerBoundId: '2', upperBoundId: '3' }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.moveListItemSuccess());
    });

    it('should dispatch failure action when moveListItem got failed', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      jest.spyOn(serviceStub, 'moveListItem').mockReturnValue(throwError(() => new Error('error')));

      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.moveListItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.moveListItem({ itemId: '1', lowerBoundId: '2', upperBoundId: '3' }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.moveListItemFailure());
    });
  });
});
