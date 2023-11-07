import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ContentListManagementEffects } from './content-list-management.effects';
import { ContentListManagementService } from '../services/content-list-management.service';
import * as contentListManagementActions from './content-list-management.actions';
import * as contentListSelectors from './content-list-management.selectors';
import { ContentList, ListItem, MoveListResponse } from '@hcworkspace/shared/content/list-management/model';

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

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('categoriesUpdated$', () => {
    it('should dispatch an action to listsLoadedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadLists').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: ['Electrical'],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listsLoadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadLists').and.returnValue(listsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: ['Electrical'],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listsLoadedFailure() })
      );
    });
  });

  describe('listSelected$', () => {
    it('should dispatch an action to itemsLoadedSuccess after success retrieving items', () => {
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
        a: contentListManagementActions.listSelected({
          selectedList: { id: '123', description: 'test', hasChildren: true } as ContentList,
        }),
      });

      expect(subject.listSelected$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.itemsLoadedSuccess({
            loadedItems: itemsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to itemsLoadedFailure when there has been error retrieving items', () => {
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
        a: contentListManagementActions.listSelected({
          selectedList: { id: '123', description: 'test', hasChildren: true } as ContentList,
        }),
      });

      expect(subject.listSelected$).toBeObservable(hot('-a', { a: contentListManagementActions.itemsLoadedFailure() }));
    });
  });

  describe('listsLoaded$', () => {
    it('should dispatch an action to listsLoadedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadLists').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listsLoaded({
          categories: ['Electrical'],
          parentId: '1',
        }),
      });

      expect(subject.listsLoaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listsLoadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadLists').and.returnValue(listsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listsLoaded({
          categories: ['Electrical'],
          parentId: '1',
        }),
      });

      expect(subject.listsLoaded$).toBeObservable(hot('-a', { a: contentListManagementActions.listsLoadedFailure() }));
    });
  });

  describe('listAdded$', () => {
    it('should dispatch an action to listAddedSuccess after success adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListManagementServiceResponse = cold('a', { a: listResponse });
      const serviceSpy = spyOn(serviceStub, 'addContentList').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      });

      expect(subject.listAdded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listAddedSuccess({
            list: listResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listAddedFailure when there has been error adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'addContentList').and.returnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      });

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: contentListManagementActions.listAddedFailure() }));
    });
  });

  describe('listDeleted$', () => {
    it('should dispatch an action to listDeletedSuccess after success deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'deleteList').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeleted({
          listId: '1234',
        }),
      });

      expect(subject.listDeleted$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listDeletedSuccess(),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listDeletedFailure when there has been error deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'deleteList').and.returnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeleted({
          listId: '1234',
        }),
      });

      expect(subject.listDeleted$).toBeObservable(hot('-a', { a: contentListManagementActions.listDeletedFailure() }));
    });
  });

  describe('listMoved$', () => {
    it('should dispatch an action to listMovedSuccess after success moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'moveList').and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      });

      expect(subject.listMoved$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listMovedSuccess(),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listMovedFailure when there has been error moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'moveList').and.returnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      });

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: contentListManagementActions.listMovedFailure() }));
    });

    it('should dispatch an action to listMovedDuplicateNameFailure when there has been error moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: {
          error: 'ListWithSameDescriptionAlreadyExists',
        } as MoveListResponse,
        status: 400,
        statusText: 'Bad Request',
      });

      const listResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'moveList').and.returnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      });

      expect(subject.listMoved$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listMovedDuplicateNameFailure() })
      );
    });
  });

  describe('listsReloaded$', () => {
    it('should dispatch an action to listsReloadedSuccess after successfully deleting a list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(contentListSelectors.contentListManagementQuery.getCategories, [
        'Favorites',
        'Electrical',
      ]);
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadLists')
        .withArgs(['Favorites', 'Electrical'])
        .and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeletedSuccess(),
      });

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsReloadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listsReloadedSuccess after successfully moving a list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(contentListSelectors.contentListManagementQuery.getCategories, [
        'Favorites',
        'Electrical',
      ]);
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadLists')
        .withArgs(['Favorites', 'Electrical'])
        .and.returnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMovedSuccess(),
      });

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsReloadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listsReloadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(contentListSelectors.contentListManagementQuery.getCategories, [
        'Favorites',
        'Electrical',
      ]);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadLists').and.returnValue(listsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeletedSuccess(),
      });

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listsReloadedFailure() })
      );
    });
  });
});
