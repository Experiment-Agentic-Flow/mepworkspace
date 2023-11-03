import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AddListItemFacade } from './add-list-item.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ContentListAction from './content-list-management.actions';

describe('AddListItemFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AddListItemFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(AddListItemFacade);
    expect(subject).toBeTruthy();
  });

  describe('addItemSuccess$', () => {
    it('should emit when an item was succesfully added', () => {
      const subject = TestBed.inject(AddListItemFacade);
      const emits = [];

      subject.addItemSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ContentListAction.itemAddedToListSuccess({ item: {} as any }));

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('addItemFailure$', () => {
    it('should emit when an item failed to be added', () => {
      const subject = TestBed.inject(AddListItemFacade);
      const emits = [];

      subject.addItemFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ContentListAction.itemAddedToListFailure());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('itemSelectedToAdd', () => {
    it('should dispatch an action containing the item provider and item id ', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      const subject = TestBed.inject(AddListItemFacade);

      subject.itemSelectedToAdd('provider', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        ContentListAction.itemSelectedToAdd({ itemProvider: 'provider', itemId: 'item-id' })
      );
    });
  });
});
