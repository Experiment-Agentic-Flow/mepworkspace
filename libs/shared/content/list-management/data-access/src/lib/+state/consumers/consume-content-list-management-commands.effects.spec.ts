import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { ConsumeContentListManagementCommandsEffects } from './consume-content-list-management-commands.effects';
import { ContentListManagementCommands } from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

describe('ConsumeContentListManagementCommandsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ConsumeContentListManagementCommandsEffects, provideMockActions(() => actions$)],
    });
  });

  describe('checkListExists$', () => {
    it('should dispatch checkListExists on checkListExists command', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', {
        a: ContentListManagementCommands.checkListExists({
          categories: ['category1'],
          description: 'description1',
          parentId: 'parentId1',
          entityId: 'entityId1',
          requestId: 'requestId1',
        }),
      });

      const effects = TestBed.inject(ConsumeContentListManagementCommandsEffects);

      expect(effects.checkListExists$).toBeObservable(
        hot('a', {
          a: ContentListActions.checkListExists({
            categories: ['category1'],
            description: 'description1',
            parentId: 'parentId1',
            entityId: 'entityId1',
            requestId: 'requestId1',
          }),
        })
      );
    });
  });

  describe('loadLists$', () => {
    it('should dispatch loadLists on loadLists command', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', {
        a: ContentListManagementCommands.loadLists({
          categories: ['category1'],
          entityId: 'entityId1',
        }),
      });

      const effects = TestBed.inject(ConsumeContentListManagementCommandsEffects);

      expect(effects.loadLists$).toBeObservable(
        hot('a', {
          a: ContentListActions.loadLists({ categories: ['category1'], entityId: 'entityId1' }),
        })
      );
    });
  });

  describe('listAdded$', () => {
    it('should dispatch listAddedSuccess on listAdded command', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', {
        a: ContentListManagementCommands.listAdded({
          list: <any>contentList,
        }),
      });

      const effects = TestBed.inject(ConsumeContentListManagementCommandsEffects);

      expect(effects.listAdded$).toBeObservable(
        hot('a', {
          a: ContentListActions.listAddedSuccess({ list: <any>contentList }),
        })
      );
    });
  });
});
