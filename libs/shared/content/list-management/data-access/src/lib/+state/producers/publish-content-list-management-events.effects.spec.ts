import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { checkListExistsComplete, listAddedSuccess } from '../list/content-list.actions';
import { PublishContentListManagementEventsEffects } from './publish-content-list-management-events.effects';
import { ContentListManagementEvents } from '@hcworkspace/shared/content/list-management/api';

describe('PublishContentListManagementEventsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PublishContentListManagementEventsEffects,
        provideMockActions(() => actions$)
      ],
    });
  });

  describe('checkListExistsComplete$', () => {
    it('should dispatch checkListExistsComplete on checkListExistsComplete', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', { a: checkListExistsComplete({ 
        exists: true, categories: ['category1'], description: 'description1', parentId: 'parentId1', entityId: 'entityId1'
       }) });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.checkListExistsComplete$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.checkListExistsComplete({ 
             exists: true, categories: ['category1'], description: 'description1', parentId: 'parentId1', entityId: 'entityId1'}),
        })
      );
    });
  });

  describe('listAddedSuccess$', () => {
    it('should dispatch listAddedSuccess on listAddedSuccess', () => {
      const contentList = {
        id: 'listId',
      };
      actions$ = hot('a', { a: listAddedSuccess({ list: <any>contentList }) });

      const effects = TestBed.inject(PublishContentListManagementEventsEffects);

      expect(effects.listAddedSuccess$).toBeObservable(
        hot('a', {
          a: ContentListManagementEvents.listAddedSuccess({ list: <any>contentList }),
        })
      );
    });
  });
});
