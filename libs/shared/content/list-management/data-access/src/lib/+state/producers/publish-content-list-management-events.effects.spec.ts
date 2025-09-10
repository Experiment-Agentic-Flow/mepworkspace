import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { listAddedSuccess } from '../list/content-list.actions';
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
