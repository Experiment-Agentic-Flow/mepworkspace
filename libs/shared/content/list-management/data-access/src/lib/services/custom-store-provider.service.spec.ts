import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';
import { CustomStoreProviderService } from './custom-store-provider.service';
import { signal } from '@angular/core';
import { ContextFacade } from '../+state/context/context.facade';

describe('CustomStoreProviderService', () => {
  beforeEach(() => {
    const listItemFacade = MockService(ContentListItemFacade, {
      itemCreatedSuccess$: new Subject<any>(),
      itemCreatedFailure$: new Subject<any>(),
      itemUpdatedSuccess$: new Subject<any>(),
      itemUpdatedFailure$: new Subject<any>(),
      itemsLoadedSuccess$: new Subject<any>(),
      itemsLoadedFailure$: new Subject<any>(),
      sanitizedItemsLoadedSuccess$: new Subject<any>(),
      sanitizedItemsLoadedFailure$: new Subject<any>(),
      itemDeletedSuccess$: new Subject<any>(),
      itemDeletedFailure$: new Subject<any>(),
    });

    const contextFacade = MockService(ContextFacade, {
      isSanitizedContentShown: signal(false),
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        CustomStoreProviderService,
        { provide: ContentListItemFacade, useFactory: () => listItemFacade },
        { provide: ContextFacade, useFactory: () => contextFacade },
      ],
    });
  });

  describe('Custom store', () => {
    describe('Insert', () => {
      it('should request the new item be created', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemCreated = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal(''));
        const newItem = { description: 'item', source: 'source', sourceIdentifier: 'source-identifier' };
        store.insert({ ...newItem });

        expect(listItemFacade.itemCreated).toHaveBeenCalledWith(newItem);
      });

      it('should provide a success response when a new item has been created', fakeAsync(() => {
        const createdListItem: ContentListItem = {
          id: 'id',
          listId: 'listId',
          description: 'item',
          source: 'source',
          sourceIdentifier: 'source-identifier',
          itemProps: {},
        };
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemCreatedSubject = new BehaviorSubject(null);

        listItemFacade.itemCreatedSuccess$ = itemCreatedSubject.asObservable();
        listItemFacade.itemCreatedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(signal(''));

        // Act
        const result = customStore.insert({} as any);
        tick(100);

        // Nothing created, promise stil pending
        expect((result as any).state()).toEqual('pending');

        itemCreatedSubject.next(createdListItem);
        tick();

        // Item created, promise should resolve
        expect(result).resolves.toBe(createdListItem);
      }));

      it('should provide a failure response when an item failure exists that is related to the new item', fakeAsync(() => {
        const newItem: ResolvedListItem = {
          description: 'item',
          source: 'source',
          sourceIdentifier: 'source-identifier',
          itemProps: {},
        };

        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemCreatedFailureSubject = new BehaviorSubject({ item: null } as any);
        listItemFacade.itemCreatedFailure$ = itemCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));

        // Act
        const result = store.insert(newItem);
        tick(100);

        // No failure for item, promise stil pending
        expect((result as any).state()).toEqual('pending');

        itemCreatedFailureSubject.next({ item: newItem });
        tick();

        // Failure for item, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);

        const itemCreatedSuccessSubject = new BehaviorSubject({} as any);
        listItemFacade.itemCreatedSuccess$ = itemCreatedSuccessSubject.asObservable();

        const itemCreatedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemCreatedFailure$ = itemCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));

        await store.insert({});

        expect(itemCreatedSuccessSubject.observed).toBe(false);
        expect(itemCreatedFailureSubject.observed).toBe(false);
      });
    });

    describe('Load', () => {
      it('should request to load the items', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.loadListItems = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal('test'));
        store.load({});

        expect(listItemFacade.loadListItems).toHaveBeenCalledWith('test');
      });

      it('should request to load the sanitized items', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.loadSanitizedItems = jest.fn();
        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal('test'));
        store.load({});

        expect(listItemFacade.loadSanitizedItems).toHaveBeenCalled();
      });

      it('should request to load sanitized items with paging values from load options', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.loadSanitizedItems = jest.fn();
        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal('test'));
        store.load({ skip: 30, take: 10 } as any);

        expect(listItemFacade.loadSanitizedItems).toHaveBeenCalledWith(4, 10);
      });

      it('should provide a success response when the items have been loaded', fakeAsync(() => {
        const listItems: ContentListItem[] = [
          {
            id: 'id',
            listId: 'listId',
            description: 'item',
            source: 'source',
            sourceIdentifier: 'source-identifier',
            itemProps: {},
          },
        ];
        const response = { data: listItems, totalCount: 1 };

        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemsLoadedSubject = new BehaviorSubject(null);

        listItemFacade.itemsLoadedSuccess$ = itemsLoadedSubject.asObservable();
        listItemFacade.itemsLoadedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(signal(''));

        // Act
        const result = customStore.load({} as any);
        tick(100);

        // Nothing created, promise still pending
        expect((result as any).state()).toEqual('pending');

        itemsLoadedSubject.next(listItems);
        tick();

        // Items loaded, promise should resolve
        expect(result).resolves.toStrictEqual(response);
      }));

      it('should provide a failure response when items could not be loaded', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemsLoadedFailureSubject = new BehaviorSubject({} as any);
        listItemFacade.itemsLoadedFailure$ = itemsLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal('list-id'));

        // Act
        const result = store.load({});
        tick(100);

        // Failure for loading items, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should provide a sanitized success response when sanitized content is shown', fakeAsync(() => {
        const listItems: ContentListItem[] = [
          {
            id: 'id',
            listId: 'listId',
            description: 'item',
            source: 'source',
            sourceIdentifier: 'source-identifier',
            itemProps: {},
          },
        ];
        const response = { items: listItems, totalCount: 35 };

        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const sanitizedItemsLoadedSubject = new Subject<any>();
        listItemFacade.sanitizedItemsLoadedSuccess$ = sanitizedItemsLoadedSubject.asObservable();
        listItemFacade.sanitizedItemsLoadedFailure$ = new Subject();
        listItemFacade.loadSanitizedItems = jest.fn();

        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(signal(''));

        const result = customStore.load({ skip: 10, take: 20 } as any);
        tick(100);

        expect((result as any).state()).toEqual('pending');

        sanitizedItemsLoadedSubject.next(response);
        tick();

        expect(listItemFacade.loadSanitizedItems).toHaveBeenCalledWith(1, 20);
        expect(result).resolves.toStrictEqual({ data: listItems, totalCount: 35 });
      }));

      it('should provide a sanitized failure response when sanitized items could not be loaded', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const sanitizedItemsLoadedFailureSubject = new BehaviorSubject({} as any);
        listItemFacade.sanitizedItemsLoadedFailure$ = sanitizedItemsLoadedFailureSubject.asObservable();
        listItemFacade.loadSanitizedItems = jest.fn();

        const contextFacade = TestBed.inject(ContextFacade);
        contextFacade.isSanitizedContentShown = signal(true);

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal('list-id'));

        const result = store.load({});
        tick(100);

        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);

        const itemsLoadedSuccessSubject = new BehaviorSubject({} as any);
        listItemFacade.itemsLoadedSuccess$ = itemsLoadedSuccessSubject.asObservable();

        const itemsLoadedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemsLoadedFailure$ = itemsLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));

        await store.load({});

        expect(itemsLoadedSuccessSubject.observed).toBe(false);
        expect(itemsLoadedFailureSubject.observed).toBe(false);
      });
    });

    describe('Update', () => {
      it('should request the new item be updated', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemUpdated = jest.fn();
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal(''));
        const updated = { description: 'description' };
        store.load();
        store.update('item-id', { ...updated });

        expect(listItemFacade.itemUpdated).toHaveBeenCalledWith('list-id', 'item-id', updated);
      });

      it('should provide a success response when a new item has been updated', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemUpdatedSubject = new BehaviorSubject(null);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);

        listItemFacade.itemUpdatedSuccess$ = itemUpdatedSubject.asObservable();
        listItemFacade.itemUpdatedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(signal(''));
        customStore.load();

        // Act
        const result = customStore.update('item-id', {} as any);
        tick(100);

        // Nothing created, promise still pending
        expect((result as any).state()).toEqual('pending');

        itemUpdatedSubject.next('item-id');
        tick();

        // Item updated, promise should resolve
        expect(result).resolves.toBe('item-id');
      }));

      it('should provide a failure response when the specified item failed to be updated', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemUpdatedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemUpdatedFailure$ = itemUpdatedFailureSubject.asObservable();
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));
        store.load();

        // Act
        const result = store.update('item-id', {});
        tick(100);

        // No failure for item, promise still pending
        expect((result as any).state()).toEqual('pending');

        itemUpdatedFailureSubject.next('item-id');
        tick();

        // Failure for item, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);

        const itemUpdatedSuccessSubject = new BehaviorSubject('');
        listItemFacade.itemUpdatedSuccess$ = itemUpdatedSuccessSubject.asObservable();

        const itemUpdatedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemUpdatedFailure$ = itemUpdatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));

        await store.update('', {});

        expect(itemUpdatedSuccessSubject.observed).toBe(false);
        expect(itemUpdatedFailureSubject.observed).toBe(false);
      });
    });

    describe('Remove', () => {
      it('should request the specified item to be deleted', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);
        listItemFacade.itemDeleted = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(signal('list-id'));
        store.load();
        store.remove('item-id');

        expect(listItemFacade.itemDeleted).toHaveBeenCalledWith('list-id', 'item-id');
      });

      it('should provide a success response when the specified item has been deleted', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);
        const itemDeletedSubject = new BehaviorSubject(null);

        listItemFacade.itemDeletedSuccess$ = itemDeletedSubject.asObservable();
        listItemFacade.itemDeletedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(signal('list-id'));
        customStore.load();

        // Act
        const result = customStore.remove('item-id');
        tick(100);

        // Nothing created, promise still pending
        expect((result as any).state()).toEqual('pending');

        itemDeletedSubject.next('deleted');
        tick();

        // Item deleted, promise should resolve
        expect(result).resolves.toBe('deleted');
      }));

      it('should provide a failure response when the specified item failed to be deleted', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);
        const itemDeletedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemDeletedFailure$ = itemDeletedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal('list-id'));
        store.load();

        // Act
        const result = store.remove('item-id');
        tick(100);

        // No failure for item, promise still pending
        expect((result as any).state()).toEqual('pending');

        itemDeletedFailureSubject.next('item-id');
        tick();

        // Failure for item, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemsLoadedSuccess$ = of([{ id: 'item-id', listId: 'list-id' }] as ContentListItem[]);

        const itemDeletedSuccessSubject = new BehaviorSubject('');
        listItemFacade.itemDeletedSuccess$ = itemDeletedSuccessSubject.asObservable();

        const itemDeletedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemDeletedFailure$ = itemDeletedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(signal(''));

        await store.remove('');

        expect(itemDeletedSuccessSubject.observed).toBe(false);
        expect(itemDeletedFailureSubject.observed).toBe(false);
      });
    });
  });
});
