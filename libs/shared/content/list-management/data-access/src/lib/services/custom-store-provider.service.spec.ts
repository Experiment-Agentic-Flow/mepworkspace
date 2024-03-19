import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';
import { CustomStoreProviderService } from './custom-store-provider.service';

describe('CustomStoreProviderService', () => {
  beforeEach(() => {
    const listItemFacade = MockService(ContentListItemFacade, {
      itemCreatedSuccess$: new Subject<any>(),
      itemCreatedFailure$: new Subject<any>(),
      itemUpdatedSuccess$: new Subject<any>(),
      itemUpdatedFailure$: new Subject<any>(),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CustomStoreProviderService,
        { provide: LIST_MANAGEMENT_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
        { provide: ContentListItemFacade, useFactory: () => listItemFacade },
      ],
    });
  });

  describe('Custom store', () => {
    describe('Insert', () => {
      it('should request the new item be created', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemCreated = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(() => '');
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
        const customStore = subject.createCustomStore(() => '');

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
        const itemCreatedFailureSubject = new BehaviorSubject({ item: null} as any);
        listItemFacade.itemCreatedFailure$ = itemCreatedFailureSubject.asObservable(); 
        
        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(() => '');

        // Act
        const result = store.insert(newItem);
        tick(100);

         // No failure for item, promise stil pending
        expect((result as any).state()).toEqual('pending');

        itemCreatedFailureSubject.next({ item: newItem});
        tick();

        // Failure for item, promise should resolve
        expect(result).rejects.toThrow();
      }));

       it('should unsubscribe all streams', async() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);

        const itemCreatedSuccessSubject = new BehaviorSubject({} as any);
        listItemFacade.itemCreatedSuccess$ = itemCreatedSuccessSubject.asObservable();
        
        const itemCreatedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemCreatedFailure$ = itemCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(() => '');
       
        await store.insert({});

        expect(itemCreatedSuccessSubject.observed).toBe(false);
        expect(itemCreatedFailureSubject.observed).toBe(false);
      })
    });

    describe('Load', () => {
      it('should return an observable that resolves to an array of objects', () => {
        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const customStore = customStoreProviderService.createCustomStore(() => 'test');
        const result = customStore.load({});
        result.then((res) => {
          expect(res).toEqual([]);
        });
      });
    });

    describe('Update', () => {
      it('should request the new item be updated', () => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        listItemFacade.itemUpdated = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore(() => '');
        const updated = { description: 'description' };
        store.update('item-id', { ...updated });

        expect(listItemFacade.itemUpdated).toHaveBeenCalledWith('item-id', updated);
      });

      it('should provide a success response when a new item has been updated', fakeAsync(() => {
        const updatedListItem: ContentListItem = {
          id: 'id',
          listId: 'listId',
          description: 'item',
          source: 'source',
          sourceIdentifier: 'source-identifier',
          itemProps: {},
        };
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemUpdatedSubject = new BehaviorSubject(null);

        listItemFacade.itemUpdatedSuccess$ = itemUpdatedSubject.asObservable();
        listItemFacade.itemUpdatedFailure$ = new Subject();
        
        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore(() => '');

        // Act
        const result = customStore.update('item-id', {} as any);
        tick(100);
        
        // Nothing created, promise stil pending
        expect((result as any).state()).toEqual('pending');

        itemUpdatedSubject.next(updatedListItem);
        tick();

        // Item updated, promise should resolve
        expect(result).resolves.toBe(updatedListItem);
      }));

      it('should provide a failure response when the specified item failed to be updated', fakeAsync(() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);
        const itemUpdatedFailureSubject = new BehaviorSubject({ itemId: null} as any);
        listItemFacade.itemUpdatedFailure$ = itemUpdatedFailureSubject.asObservable(); 
        
        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(() => '');

        // Act
        const result = store.update('item-id', {});
        tick(100);

         // No failure for item, promise stil pending
        expect((result as any).state()).toEqual('pending');

        itemUpdatedFailureSubject.next({ itemId: 'item-id'});
        tick();

        // Failure for item, promise should resolve
        expect(result).rejects.toThrow();
      }));

       it('should unsubscribe all streams', async() => {
        const listItemFacade = TestBed.inject(ContentListItemFacade);

        const itemUpdatedSuccessSubject = new BehaviorSubject({} as any);
        listItemFacade.itemUpdatedSuccess$ = itemUpdatedSuccessSubject.asObservable();
        
        const itemUpdatedFailureSubject = new BehaviorSubject(null);
        listItemFacade.itemUpdatedFailure$ = itemUpdatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore(() => '');
       
        await store.update('', {});

        expect(itemUpdatedSuccessSubject.observed).toBe(false);
        expect(itemUpdatedFailureSubject.observed).toBe(false);
      })
    })
  });
});
