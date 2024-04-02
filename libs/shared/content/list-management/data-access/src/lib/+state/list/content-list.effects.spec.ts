import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContentList, ErrorMessage, UpdateResponse } from '@hcworkspace/shared/content/list-management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject, Subject, delay, of } from 'rxjs';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as contentListManagementActions from './content-list.actions';
import * as ContentListSelectors from './content-list.selectors';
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
        a: contentListManagementActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.expandedListsLoadedSuccess({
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
        a: contentListManagementActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).nthCalledWith(1, ['Favorites', 'Electrical']);
      expect(serviceStub.loadLists).nthCalledWith(2, ['Favorites', 'Electrical'], '2345');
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
        a: contentListManagementActions.loadLists({
          categories: ['Favorites', 'Electrical'],
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(hot('(-a|)', { a: contentListManagementActions.listsLoadedFailure() }));
    });
  });

  describe('listExpanded$', () => {
    it('should dispatch an action to listsLoadedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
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
        a: contentListManagementActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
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
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(hot('-a', { a: contentListManagementActions.listsLoadedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listExpanded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of({} as ContentList[]).pipe(delay(100)));

      const emits = [];
      subject.listExpanded$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.listExpanded({ listId: '1234' }));
      tick(50);
      actions$.next(contentListManagementActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListManagementActions.cancelExistingCategoryEffects());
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
        a: contentListManagementActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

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
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: contentListManagementActions.listAddedFailure() }));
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
        a: contentListManagementActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listAddedDuplicateNameFailure() })
      );
    });

    it('should dispatch an action to cancel the lists loading when the listAdded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(of({} as ContentList).pipe(delay(100)));

      const emits = [];
      subject.listAdded$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.listAdded({ categories: ['Mechanical'], list: {} as ContentList }));
      tick(50);
      actions$.next(contentListManagementActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListManagementActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listDeleted$', () => {
    it('should dispatch an action to listDeletedSuccess after success deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listDeletedSuccess(),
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
        a: contentListManagementActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(hot('-a', { a: contentListManagementActions.listDeletedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listDeleted action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'deleteList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listDeleted$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.listDeleted({ listId: '1234' }));
      tick(50);
      actions$.next(contentListManagementActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListManagementActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listMoved$', () => {
    it('should dispatch an action to listMovedSuccess after success moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listMovedSuccess(),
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
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: contentListManagementActions.listMovedFailure() }));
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
        a: contentListManagementActions.listMoved({
          sourceListId: '1234',
          destinationListId: '2345',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listMovedDuplicateNameFailure() })
      );
    });

    it('should dispatch an action to cancel the lists loading when the listMoved action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const responseSubject = new Subject<void>();
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(responseSubject.asObservable().pipe(delay(100)));
      responseSubject.next();

      const emits = [];
      subject.listMoved$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.listMoved({ sourceListId: '1234', destinationListId: '2345' }));
      tick(50);
      actions$.next(contentListManagementActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListManagementActions.cancelExistingCategoryEffects());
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
        a: contentListManagementActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listRenamedSuccess({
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
        a: contentListManagementActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(hot('-a', { a: contentListManagementActions.listRenamedFailure() }));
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
        a: contentListManagementActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listRenamedDuplicateNameFailure() })
      );
    });

    it('should dispatch an action to cancel the lists loading when the listRenamed action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listRenamed$.subscribe((action) => emits.push(action));

      actions$.next(contentListManagementActions.listRenamed({ listId: '1234', newDescription: 'test' }));
      tick(50);
      actions$.next(contentListManagementActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(contentListManagementActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listsReloaded$', () => {
    it('should dispatch an action to listsReloadedSuccess after successfully deleting a list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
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
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listDeletedSuccess(),
      }) as any;

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsReloadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical']);
    });

    it('should dispatch an action to listsReloadedSuccess after successfully moving a list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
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
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.listMovedSuccess(),
      }) as any;

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.listsReloadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical']);
    });

    it('should dispatch an action to listsReloadedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listsResponse);

      actions$ = hot('-a', {
        a: contentListManagementActions.listDeletedSuccess(),
      }) as any;

      expect(subject.listsReloaded$).toBeObservable(
        hot('-a', { a: contentListManagementActions.listsReloadedFailure() })
      );
    });
  });
});
