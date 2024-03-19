import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ListItemActions } from './content-list-item.actions';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentListItemFacade } from './content-list-item.facade';

describe('ContentListItemFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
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

    it('should expose a success stream that emits the item that was succesfully created', () => {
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
      
      // Act
      subject.itemUpdated(itemId, updates);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ListItemActions.itemUpdated({ itemId, updates }));
    });

    it('should expose a success stream that emits the item that was succesfully updated', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      const updatedItem = { id: 'id' } as any;
      subject.itemUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemUpdatedSuccess({ item: updatedItem }));

      // Assert
      expect(emits[0]).toEqual(updatedItem);
    });

    it('should expose a failure stream that emits the id of the item that failed to be updated', () => {
      const subject = TestBed.inject(ContentListItemFacade);
      const emits = [];
      subject.itemUpdatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(ListItemActions.itemUpdatedFailure({ itemId: 'failed-item-id' }));

      // Assert
      expect(emits[0]).toEqual({ itemId: 'failed-item-id' });
    });
  });
});
