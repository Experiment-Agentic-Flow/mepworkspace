import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContentList, ErrorMessage, UpdateResponse } from '@hcworkspace/shared/content/list-management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject, Subject, delay, of, throwError } from 'rxjs';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as contentListActions from './content-list.actions';
import * as contentListManagementActions from '../content-list-management.actions';
import * as ContentListSelectors from './content-list.selectors';
import * as ContentListMangementSelectors from '../content-list-management.selectors';
import { ContentListEffects } from './content-list.effects';

describe('ContentListEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const resolverProviderMock = MockService(ListItemResolverProvider, {
      getCurrentResolver: () => ({ scope: '', resolveSearchItem: () => of() }),
    });

    TestBed.configureTestingModule({
      providers: [
        ContentListEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: ListItemResolverProvider, useFactory: () => resolverProviderMock },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('loadLists$', () => {
    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, []);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, false);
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

      const contentListManagementServiceResponse = cold('(a|)', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: contentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving also expanded content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {
        'Favorites,Electrical': { selectedListId: '1234', expandedListIds: ['2345'] },
      } as any);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, []);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, false);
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

      const expandedListsResponse = [
        {
          id: '6789',
          description: 'test3',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('(a|)', { a: listsResponse });
      const contentListManagementServiceResponseExpanded = cold('(a|)', { a: expandedListsResponse });
      jest
        .spyOn(serviceStub, 'loadLists')
        .mockReturnValueOnce(contentListManagementServiceResponse)
        .mockReturnValueOnce(contentListManagementServiceResponseExpanded);
      actions$ = hot('-a', {
        a: contentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: contentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).nthCalledWith(1, ['Favorites', 'Electrical'], undefined, false);
      expect(serviceStub.loadLists).nthCalledWith(2, ['Favorites', 'Electrical'], '2345', false);
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving also expanded content lists from the current state when loadLists action was not dispatched', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, ['2345']);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, true);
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

      const expandedListsResponse = [
        {
          id: '6789',
          description: 'test3',
        },
      ] as ContentList[];

      const contentListManagementServiceResponse = cold('(a|)', { a: listsResponse });
      const contentListManagementServiceResponseExpanded = cold('(a|)', { a: expandedListsResponse });
      jest
        .spyOn(serviceStub, 'loadLists')
        .mockReturnValueOnce(contentListManagementServiceResponse)
        .mockReturnValueOnce(contentListManagementServiceResponseExpanded);
      actions$ = hot('-a', {
        a: contentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: contentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).nthCalledWith(1, ['Favorites', 'Electrical'], undefined, true);
      expect(serviceStub.loadLists).nthCalledWith(2, ['Favorites', 'Electrical'], '2345', true);
    });

    it('should dispatch an action to listsLoadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listsResponse);
      actions$ = hot('(-a|)', {
        a: contentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(hot('(-a|)', { a: contentListActions.listsLoadedFailure() }));
    });
  });

  describe('listExpanded$', () => {
    it('should dispatch an action to listsLoadedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, false);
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
      const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
        hot('-a', {
          a: contentListActions.listsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listsLoadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, true);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listsResponse);
      actions$ = hot('-a', {
        a: contentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(hot('-a', { a: contentListActions.listsLoadedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listExpanded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListMangementSelectors.getShowSanitizedContent, false);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of({} as ContentList[]).pipe(delay(100)));

      const emits = [];
      subject.listExpanded$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.listExpanded({ listId: '1234' }));
      tick(50);
      actions$.next(contentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listAdded$', () => {
    it('should dispatch an action to listAddedSuccess after success adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListManagementServiceResponse = cold('a', { a: listResponse });
      const serviceSpy = jest
        .spyOn(serviceStub, 'addContentList')
        .mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(
        hot('-a', {
          a: contentListActions.listAddedSuccess({
            list: listResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listAddedFailure when there has been error adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: contentListActions.listAddedFailure() }));
    });

    it('should dispatch an action to listAddedDuplicateNameFailure when duplicate found on adding content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '409 error',
        status: 409,
        statusText: 'Duplicate',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: contentListActions.listAddedDuplicateNameFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listAdded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(of({} as ContentList).pipe(delay(100)));

      const emits = [];
      subject.listAdded$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.listAdded({ categories: ['Mechanical'], list: {} as ContentList }));
      tick(50);
      actions$.next(contentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listDeleted$', () => {
    it('should dispatch an action to listDeletedSuccess after success deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(
        hot('-a', {
          a: contentListActions.listDeletedSuccess({ listId: '1234' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listDeletedFailure when there has been error deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'deleteList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(hot('-a', { a: contentListActions.listDeletedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listDeleted action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'deleteList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listDeleted$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.listDeleted({ listId: '1234' }));
      tick(50);
      actions$.next(contentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listMoved$', () => {
    it('should dispatch an action to listMovedSuccess after success moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(
        hot('-a', {
          a: contentListActions.listMovedSuccess({ listId: '1234' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listMovedFailure when there has been error moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: contentListActions.listMovedFailure() }));
    });

    it('should dispatch an action to listMovedDuplicateNameFailure when there has been error moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: {
          error: 'ListWithSameDescriptionAlreadyExists',
        } as UpdateResponse,
        status: 400,
        statusText: 'Bad Request',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: contentListActions.listMovedDuplicateNameFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listMoved action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const responseSubject = new Subject<void>();
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(responseSubject.asObservable().pipe(delay(100)));
      responseSubject.next();

      const emits = [];
      subject.listMoved$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.listMoved({ sourceListId: '1234', destinationListId: '2345' }));
      tick(50);
      actions$.next(contentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listRenamed$', () => {
    it('should dispatch an action to listRenamedSuccess after success renaming content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListManagementServiceResponse = cold('a', { a: listResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'renameList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', {
          a: contentListActions.listRenamedSuccess({
            listId: '1234',
            newDescription: 'test',
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listRenamedFailure when there has been error renaming content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(hot('-a', { a: contentListActions.listRenamedFailure() }));
    });

    it('should dispatch an action to listRenamedDuplicateNameFailure when duplicate found on renaming content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: {
          error: ErrorMessage.ListWithSameDescriptionAlreadyExists,
        } as UpdateResponse,
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', { a: contentListActions.listRenamedDuplicateNameFailure() })
      );
    });

    it('should dispatch an action to cancel the lists loading when the listRenamed action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listRenamed$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.listRenamed({ listId: '1234', newDescription: 'test' }));
      tick(50);
      actions$.next(contentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('showSanitizedList$', () => {
    beforeEach(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['category1', 'category2']);
    });
    
    it('should load sanitized list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of([listResponse]));
      const emits = [];
      subject.showSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.showSanitizedContent());

      expect(emits[0]).toEqual(contentListActions.listsLoadedSuccess({ loadedLists: [listResponse] }));
    });

    it('should select first sanitized list if list has children', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
        hasChildren: true,
      } as ContentList;
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of([listResponse]));
      const emits = [];
      subject.showSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.showSanitizedContent());

      expect(emits[0]).toEqual(contentListActions.listsLoadedSuccess({ loadedLists: [listResponse] }));
      expect(emits[1]).toEqual(contentListActions.selectFirstSanitizedList({ listId: '1234' }));
    });

    it('should load items of first sanitized list if list has not any children', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of([listResponse]));
      const emits = [];
      subject.showSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.showSanitizedContent());

      expect(emits[0]).toEqual(contentListActions.listsLoadedSuccess({ loadedLists: [listResponse] }));
      expect(emits[1]).toEqual(contentListActions.listSelected({ selectedList: listResponse }));
    });

    it('should send failure action when load sanitized list got failed', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(throwError(() => new Error('error')));
      const emits = [];
      subject.showSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.showSanitizedContent());

      expect(emits[0]).toEqual(contentListActions.listsLoadedFailure());
    });
  });

  describe('selectFirstSanitizedList$', () => {
    beforeEach(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['category1', 'category2']);
    });

    it('should load sanitized list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(throwError(() => new Error('error')));
      const emits = [];
      subject.selectFirstSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.selectFirstSanitizedList({ listId: 'id1' }));

      expect(emits[0]).toEqual(contentListActions.listsLoadedFailure());
    });

    it('should select first sanitized list if list has children', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const listResponse = {
        id: '1234',
        description: 'test1',
        hasChildren: true,
      } as ContentList;
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of([listResponse]));
      const emits = [];
      subject.selectFirstSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.selectFirstSanitizedList({ listId: 'id1' }));

      expect(emits[0]).toEqual(contentListActions.listsLoadedSuccess({ loadedLists: [listResponse] }));
      expect(emits[1]).toEqual(contentListActions.selectFirstSanitizedList({ listId: '1234' }));
    });

    it('should load items of first sanitized list if list has not any children', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const listResponse = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of([listResponse]));
      const emits = [];
      subject.selectFirstSanitizedList$.subscribe((action) => emits.push(action));

      actions$.next(contentListActions.selectFirstSanitizedList({ listId: 'id1' }));

      expect(emits[0]).toEqual(contentListActions.listsLoadedSuccess({ loadedLists: [listResponse] }));
      expect(emits[1]).toEqual(contentListActions.listSelected({ selectedList: listResponse }));
    });
  });
});
