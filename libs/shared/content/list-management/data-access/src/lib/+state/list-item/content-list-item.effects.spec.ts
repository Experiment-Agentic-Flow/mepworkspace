import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { ListManagementCommand } from '@hcworkspace/shared/list-management/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import * as ContentListSelectors from '../../+state/list/content-list.selectors';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as ListItemActions from './content-list-item.actions';
import { ContentListItemEffects } from './content-list-item.effects';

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
    });

    it('should make a request to save the updated item', () => {
      const selectedListId = 'selected-list-id';
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getSelectedList, { id: selectedListId } as any);

      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(of({} as any));
      const subject = TestBed.inject(ContentListItemEffects);
      subject.itemUpdated$.subscribe();

      // Act
      actions$.next(ListItemActions.itemUpdated({ itemId: 'item-id', updates: updates }));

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
      actions$.next(ListItemActions.itemUpdated({ itemId: 'item-id', updates: updates }));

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
      actions$.next(ListItemActions.itemUpdated({ itemId: 'item-id', updates: updates }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemUpdatedSuccess({ itemId: 'item-id' }));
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
          a: ListItemActions.itemDeletedSuccess(),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to itemDeletedFailure when there has been error deleting item', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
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

      expect(subject.itemDeleted$).toBeObservable(hot('-a', { a: ListItemActions.itemDeletedFailure() }));
    });
  });

  describe('loadItems$', () => {
    it('should dispatch an action to loadItemsSuccess when loading items is successful', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);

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

    it('should dispatch an action to loadItemsFailure when there has been error loading items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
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

      expect(subject.loadItems$).toBeObservable(hot('-a', { a: ListItemActions.loadItemsFailure({ listId: '1234' }) }));
    });
  });

  describe('loadCustomData$', () => {
    it('should dispatch an action to loadCustomDataSuccess when loading custom data is successful', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const mockTopazIds = ['8428', '41516', '41648'];
      const mockServiceResponse = [
        {
          id: '21757',
          topazId: '32742',
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6
        },
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1
        },
      ]

      const contentListManagementServiceResponse = cold('a', { a: mockServiceResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'loadCustomData').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ListManagementCommand.loadCustomData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(subject.loadCustomData$).toBeObservable(
        hot('-a', {
          a: ListItemActions.loadCustomDataSuccess({
            customData: mockServiceResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadCustomDataFailure when there has been error loading custom data', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListItemEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const mockTopazIds = ['8428', '41516', '41648'];

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadCustomData').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ListManagementCommand.loadCustomData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(subject.loadCustomData$).toBeObservable(hot('-a', { a: ListItemActions.loadCustomDataFailure({ error: errorResponse }) }));
    });
  });
});
