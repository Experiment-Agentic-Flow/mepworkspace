import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { ConsumeContentListManagementCommandsEffects } from './consume-content-list-management-commands.effects';
import {ContentListManagementCommands} from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

describe('ConsumeContentListManagementCommandsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ConsumeContentListManagementCommandsEffects,
        provideMockActions(() => actions$)
      ],
    });
  });

  describe('checkListExists$', () => {
    it('should dispatch listAdded on addList', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', { a: ContentListManagementCommands.checkListExists({
        categories: ['category1'],
        description: 'description1',
        parentId: 'parentId1',
        entityId: 'entityId1'
      })});

      const effects = TestBed.inject(ConsumeContentListManagementCommandsEffects);

      expect(effects.checkListExists$).toBeObservable(
        hot('a', {
          a: ContentListActions.checkListExists({categories: ['category1'], description: 'description1', parentId: 'parentId1', entityId: 'entityId1' }),
        })
      );
    });
  });

  describe('addList$', () => {
    it('should dispatch listAdded on addList', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', { a: ContentListManagementCommands.addList({
        categories: ['category1'],
        list: <any>contentList,
      })});

      const effects = TestBed.inject(ConsumeContentListManagementCommandsEffects);

      expect(effects.addList$).toBeObservable(
        hot('a', {
          a: ContentListActions.listAdded({categories: ['category1'], list: <any>contentList }),
        })
      );
    });
  });
});
