import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { ContentListItemEffects } from './content-list-item.effects';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentListQuery } from '../content-list-management.selectors';
import { ActionsSubject } from '@ngrx/store';
import { ListItemActions } from './content-list-item.actions';

describe('ContentListItemEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        ContentListItemEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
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
      store.overrideSelector(ContentListQuery.getSelectedList, { id: '' } as any);
    });

    it('should make a request to save the created item into the currently selected list', () => {
      const selectedListId = 'selected-list-id';
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListQuery.getSelectedList, { id: selectedListId } as any);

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
      subject.itemCreated$.subscribe(action => emits.push(action));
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
      subject.itemCreated$.subscribe(action => emits.push(action));
      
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
      store.overrideSelector(ContentListQuery.getSelectedList, { id: '' } as any);
    });

    it('should make a request to save the updated item', () => {
      const selectedListId = 'selected-list-id';
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListQuery.getSelectedList, { id: selectedListId } as any);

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
      subject.itemUpdated$.subscribe(action => emits.push(action));
      const emits = [];

      // Act
      actions$.next(ListItemActions.itemUpdated({ itemId: 'item-id', updates: updates }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemUpdatedFailure({ itemId: 'item-id' }));
    });

    it('should dispatch a success action with the item that was successfully updated', () => {
      const updatedItem = { ...updates, id: 'item-id', listId: 'list-id' } as ContentListItem;

      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'updateItem').mockReturnValue(of(updatedItem));
      const subject = TestBed.inject(ContentListItemEffects);
      const emits = [];
      subject.itemUpdated$.subscribe(action => emits.push(action));
      
      // Act
      actions$.next(ListItemActions.itemUpdated({ itemId: 'item-id', updates: updates }));

      // Assert
      expect(emits[0]).toEqual(ListItemActions.itemUpdatedSuccess({ item: updatedItem }));
    });
  });
});
