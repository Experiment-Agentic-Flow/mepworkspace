import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import {
  checkListExistsComplete,
  expandedListsLoadedSuccess,
  listAddedSuccess,
  listDeletedSuccess,
  listsLoadedFailure,
} from '../list/content-list.actions';
import { PublishContentListManagementEventsEffects } from './publish-content-list-management-events.effects';
import { ContentListManagementEvents } from '@hcworkspace/shared/content/list-management/api';

describe('PublishContentListManagementEventsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PublishContentListManagementEventsEffects, provideMockActions(() => actions$)],
    });
  });

  describe('checkListExistsComplete$', () => {
    it('should dispatch checkListExistsComplete on checkListExistsComplete', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', {
        a: checkListExistsComplete({
          exists: true,
          categories: ['category1'],
          description: 'description1',
          parentId: 'parentId1',
          entityId: 'entityId1',
        }),
      });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.checkListExistsComplete$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.checkListExistsComplete({
            exists: true,
            categories: ['category1'],
            description: 'description1',
            parentId: 'parentId1',
            entityId: 'entityId1',
          }),
        })
      );
    });
  });

  describe('expandedListsLoadedSuccess$', () => {
    it('should dispatch expandedListsLoadedSuccess on expandedListsLoadedSuccess', () => {
      const loadedLists = [{ id: 'list1' }, { id: 'list2' }];

      actions$ = hot('a', {
        a: expandedListsLoadedSuccess({
          loadedLists: <any>loadedLists,
        }),
      });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.expandedListsLoadedSuccess$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: <any>loadedLists }),
        })
      );
    });
  });

  describe('listsLoadedFailure$', () => {
    it('should dispatch listsLoadedFailure on listsLoadedFailure', () => {
      actions$ = hot('a', { a: listsLoadedFailure() });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.listsLoadedFailure$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.listsLoadedFailure(),
        })
      );
    });
  });

  describe('listDeletedSuccess$', () => {
    it('should dispatch listDeletedSuccess event when listDeletedSuccess action is dispatched', () => {
      actions$ = hot('a', { a: listDeletedSuccess({ listId: 'list-123' }) });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.listDeletedSuccess$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.listDeletedSuccess({ listId: 'list-123' }),
        })
      );
    });
  });
});
