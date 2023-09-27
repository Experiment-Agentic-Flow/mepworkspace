import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ContentListManagementEffects } from './content-list-management.effects';
import { ContentListManagementService } from '../services/content-list-management.service';
import * as contentListManagementActions from './content-list-management.actions';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListManagementEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListManagementEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
      ],
    });
  });

  describe('categoriesUpdated$', () => {
    it('should dispatch an action to loadRootContentListsSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const contentListsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: contentListsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadContentLists').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: ['Electrical'],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.loadRootContentListsSuccess({
            loadedContentLists: contentListsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadRootContentListsFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const contentListsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadContentLists').and.returnValue(contentListsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: ['Electrical'],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', { a: contentListManagementActions.loadRootContentListsFailure() })
      );
    });
  });

  describe('selectedContentListUpdated$', () => {
    it('should dispatch an action to loadItemsSuccess after success retrieving items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const itemsResponse = [
        {
          id: '1234',
        },
      ] as ListItem[];

      const contentListManagementServiceResponse = cold('a', { a: itemsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadItems').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.selectedContentListUpdated({
          selectedContentList: { id: '123', description: 'test', hasChildren: true } as ContentList,
        }),
      });

      expect(subject.selectedContentListUpdated$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.loadItemsSuccess({
            loadedItems: itemsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadItemsFailure when there has been error retrieving items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const itemsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadItems').and.returnValue(itemsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.selectedContentListUpdated({
          selectedContentList: { id: '123', description: 'test', hasChildren: true } as ContentList,
        }),
      });

      expect(subject.selectedContentListUpdated$).toBeObservable(
        hot('-a', { a: contentListManagementActions.loadItemsFailure() })
      );
    });
  });

  describe('contentSubListsLoaded$', () => {
    it('should dispatch an action to loadContentSubListsSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const contentListsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: contentListsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadContentLists').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.loadContentSubLists({
          categories: ['Electrical'],
          parentId: '1',
        }),
      });

      expect(subject.contentSubListsLoaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.loadContentSubListsSuccess({
            loadedContentLists: contentListsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadContentSubListsFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const contentListsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadContentLists').and.returnValue(contentListsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.loadContentSubLists({
          categories: ['Electrical'],
          parentId: '1',
        }),
      });

      expect(subject.contentSubListsLoaded$).toBeObservable(
        hot('-a', { a: contentListManagementActions.loadContentSubListsFailure() })
      );
    });
  });

  describe('contentListAdded$', () => {
    it('should dispatch an action to contentListAddedSuccess after success adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const contentListResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListManagementServiceResponse = cold('a', { a: contentListResponse });
      const serviceSpy = spyOn(serviceStub, 'addContentList').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.contentListAdded({
          categories: ['Electrical'],
          contentList: { description: 'test' } as ContentList,
        }),
      });

      expect(subject.contentListAdded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.contentListAddedSuccess({
            contentList: contentListResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to contentListAddedFailure when there has been error adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const contentListResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'addContentList').and.returnValue(contentListResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.contentListAdded({
          categories: ['Electrical'],
          contentList: { description: 'test' } as ContentList,
        }),
      });

      expect(subject.contentListAdded$).toBeObservable(
        hot('-a', { a: contentListManagementActions.contentListAddedFailure() })
      );
    });
  });
});
