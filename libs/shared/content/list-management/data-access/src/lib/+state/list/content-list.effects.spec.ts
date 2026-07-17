import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContentList, ErrorMessage, ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject, Subject, delay, of } from 'rxjs';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListDeletionHandlerProvider } from '../../services/list-deletion-handler-provider.service';
import * as ContentListActions from './content-list.actions';
import * as ContentListSelectors from './content-list.selectors';
import * as ContextSelectors from '../context/context.selectors';
import { ContentListEffects } from './content-list.effects';

describe('ContentListEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        ContentListEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: ListDeletionHandlerProvider, useFactory: () => MockService(ListDeletionHandlerProvider) },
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
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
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
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, null, null);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, '2345', null);
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving also expanded content lists with order key', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {
        'Favorites,Electrical': { selectedListId: '1234', expandedListIds: ['2345'] },
      } as any);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, []);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, true);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, null, 'orderKey');
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, '2345', 'orderKey');
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving content lists with entityId and expanded lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, ['5678']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, 'estimate-xyz');
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '5678',
          description: 'test2',
        },
      ] as ContentList[];

      const expandedListsResponse = [
        {
          id: '9012',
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: 'estimate-xyz',
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], 'estimate-xyz', null, null);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], 'estimate-xyz', '5678', null);
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving also expanded content lists from the current state when loadLists action was not dispatched', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, ['2345']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, true);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);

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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse.concat(expandedListsResponse),
          }),
        })
      );

      expect(serviceStub.loadLists).toHaveBeenCalledTimes(2);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, null, null);
      expect(serviceStub.loadLists).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, '2345', null);
    });

    it('should dispatch an action to expandedListsLoadedSuccess after success retrieving content lists with order key', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, []);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, true);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(serviceSpy).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, null, 'orderKey');
    });

    it('should dispatch an action to expandedListsLoadedSuccess and pass entityId when provided', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getContentListTreeStatesByCategory, {});
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContentListSelectors.getExpandedListIds, []);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, 'estimate-123');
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: 'estimate-123',
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.expandedListsLoadedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(serviceSpy).toHaveBeenCalledWith(['Favorites', 'Electrical'], 'estimate-123', null, null);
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
        a: ContentListActions.loadLists({
          categories: ['Favorites', 'Electrical'],
          entityId: null,
        }),
      }) as any;

      expect(subject.loadLists$).toBeObservable(hot('(-a|)', { a: ContentListActions.listsLoadedFailure() }));
    });
  });

  describe('listExpanded$', () => {
    it('should dispatch an action to listExpandedSuccess after success retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listExpandedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to listExpandedSuccess after success retrieving content lists with order key', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, true);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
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
        a: ContentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listExpandedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith(['Favorites', 'Electrical'], null, '1', 'orderKey');
    });

    it('should dispatch an action to listExpandedFailure when there has been error retrieving content lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, true);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listsResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listsResponse);
      actions$ = hot('-a', {
        a: ContentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(hot('-a', { a: ContentListActions.listExpandedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listExpanded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, null);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(of({} as ContentList[]).pipe(delay(100)));

      const emits = [];
      subject.listExpanded$.subscribe((action) => emits.push(action));

      actions$.next(ContentListActions.listExpanded({ listId: '1234' }));
      tick(50);
      actions$.next(ContentListActions.loadLists({ categories: ['Favorites', 'Electrical'], entityId: null }));
      tick(51);

      expect(emits[0]).toEqual(ContentListActions.cancelExistingCategoryEffects());
    }));

    it('should dispatch an action to listExpandedSuccess after success retrieving content lists with entityId', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, false);
      store.overrideSelector(ContentListSelectors.getEntityId, 'estimate-456');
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
        a: ContentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listExpandedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(serviceSpy).toHaveBeenCalledWith(['Favorites', 'Electrical'], 'estimate-456', '1', null);
    });

    it('should dispatch an action to listExpandedSuccess after success retrieving content lists with both entityId and orderKey', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      store.overrideSelector(ContextSelectors.getIsSanitizedContentShown, false);
      store.overrideSelector(ContextSelectors.getIsOrderedContentShown, true);
      store.overrideSelector(ContentListSelectors.getEntityId, 'estimate-789');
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
        a: ContentListActions.listExpanded({
          listId: '1',
        }),
      }) as any;

      expect(subject.listExpanded$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listExpandedSuccess({
            loadedLists: listsResponse,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(serviceSpy).toHaveBeenCalledWith(['Favorites', 'Electrical'], 'estimate-789', '1', 'orderKey');
    });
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
        a: ContentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listAddedSuccess({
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
        a: ContentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: ContentListActions.listAddedFailure() }));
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
        a: ContentListActions.listAdded({
          categories: ['Electrical'],
          list: { description: 'test' } as ContentList,
        }),
      }) as any;

      expect(subject.listAdded$).toBeObservable(hot('-a', { a: ContentListActions.listAddedDuplicateNameFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listAdded action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ContentListSelectors.getCategories, ['Favorites', 'Electrical']);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(of({} as ContentList).pipe(delay(100)));

      const emits = [];
      subject.listAdded$.subscribe((action) => emits.push(action));

      actions$.next(ContentListActions.listAdded({ categories: ['Mechanical'], list: {} as ContentList }));
      tick(50);
      actions$.next(ContentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(ContentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('listDeleted$', () => {
    it('should dispatch an action to listDeletedSuccess after success deleting content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ContentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listDeletedSuccess({ listId: '1234' }),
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
        a: ContentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(hot('-a', { a: ContentListActions.listDeletedFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listDeleted action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'deleteList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listDeleted$.subscribe((action) => emits.push(action));

      actions$.next(ContentListActions.listDeleted({ listId: '1234' }));
      tick(50);
      actions$.next(ContentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(ContentListActions.cancelExistingCategoryEffects());
    }));

    it('should dispatch an action to listDeletedSuccess when there is a deletionHandler set and deleting content list is allowed', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      jest.spyOn(serviceStub, 'deleteList').mockReturnValue(of(true));
      jest.spyOn(serviceStub, 'getDescendantsListIds').mockReturnValue(of([]));

      const deletionHandlerMock = {
        scope: 'test',
        canDelete: jest.fn().mockReturnValue(of(true)),
      } as ListDeletionHandler;
      const listDeletionHandlerProvider = TestBed.inject(ListDeletionHandlerProvider);
      jest.spyOn(listDeletionHandlerProvider, 'getCurrentHandler').mockReturnValue(deletionHandlerMock);

      actions$ = hot('-a', {
        a: ContentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listDeletedSuccess({ listId: '1234' }),
        })
      );
      expect(serviceStub.getDescendantsListIds).toHaveBeenCalledWith('1234');
      expect(listDeletionHandlerProvider.getCurrentHandler).toHaveBeenCalled();
      expect(listDeletionHandlerProvider.getCurrentHandler().canDelete).toHaveBeenCalledWith(['1234']);
      expect(serviceStub.deleteList).toHaveBeenCalled();
    });

    it('should dispatch an action to listDeletedRejected when there is a deletionHandler set and deleting content list is not allowed', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const deletionHandlerMock = {
        scope: 'test',
        canDelete: jest.fn().mockReturnValue(of(false)),
      } as ListDeletionHandler;
      const listDeletionHandlerProvider = TestBed.inject(ListDeletionHandlerProvider);
      jest.spyOn(listDeletionHandlerProvider, 'getCurrentHandler').mockReturnValue(deletionHandlerMock);

      jest.spyOn(serviceStub, 'getDescendantsListIds').mockReturnValue(of([]));

      actions$ = hot('-a', {
        a: ContentListActions.listDeleted({
          listId: '1234',
        }),
      }) as any;

      expect(subject.listDeleted$).toBeObservable(hot('-a', { a: ContentListActions.listDeletedRejected() }));
    });
  });

  describe('listMoved$', () => {
    it('should dispatch an action to listMovedSuccess after success moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);

      const contentListManagementServiceResponse = cold('a', { a: true });
      const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(contentListManagementServiceResponse);
      actions$ = hot('-a', {
        a: ContentListActions.listMoved({
          sourceListId: '1234',
          upperBoundId: '2345',
          lowerBoundId: '3456',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listMovedSuccess({ listId: '1234' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith('1234', '3456', '2345', undefined);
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
        a: ContentListActions.listMoved({
          sourceListId: '1234',
          upperBoundId: '2345',
          lowerBoundId: '3456',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: ContentListActions.listMovedFailure() }));
    });

    it('should dispatch an action to listMovedDuplicateNameFailure when there has been error moving content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: ErrorMessage.ListWithSameDescriptionAlreadyExists,
        status: 400,
        statusText: 'Bad Request',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ContentListActions.listMoved({
          sourceListId: '1234',
          upperBoundId: '2345',
          lowerBoundId: '3456',
        }),
      }) as any;

      expect(subject.listMoved$).toBeObservable(hot('-a', { a: ContentListActions.listMovedDuplicateNameFailure() }));
    });

    it('should dispatch an action to cancel the lists loading when the listMoved action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const responseSubject = new Subject<void>();
      jest.spyOn(serviceStub, 'moveList').mockReturnValue(responseSubject.asObservable().pipe(delay(100)));
      responseSubject.next();

      const emits = [];
      subject.listMoved$.subscribe((action) => emits.push(action));

      actions$.next(ContentListActions.listMoved({ sourceListId: '1234', upperBoundId: '2345', lowerBoundId: '3456' }));
      tick(50);
      actions$.next(ContentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(ContentListActions.cancelExistingCategoryEffects());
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
        a: ContentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', {
          a: ContentListActions.listRenamedSuccess({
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
        a: ContentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(hot('-a', { a: ContentListActions.listRenamedFailure() }));
    });

    it('should dispatch an action to listRenamedDuplicateNameFailure when duplicate found on renaming content list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: ErrorMessage.ListWithSameDescriptionAlreadyExists,
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ContentListActions.listRenamed({
          listId: '1234',
          newDescription: 'test',
        }),
      }) as any;

      expect(subject.listRenamed$).toBeObservable(
        hot('-a', { a: ContentListActions.listRenamedDuplicateNameFailure() })
      );
    });

    it('should dispatch an action to cancel the lists loading when the listRenamed action is not finished', fakeAsync(() => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      jest.spyOn(serviceStub, 'renameList').mockReturnValue(of(true).pipe(delay(100)));

      const emits = [];
      subject.listRenamed$.subscribe((action) => emits.push(action));

      actions$.next(ContentListActions.listRenamed({ listId: '1234', newDescription: 'test' }));
      tick(50);
      actions$.next(ContentListActions.loadLists({ categories: ['Favorites', 'Electrical'] }));
      tick(51);

      expect(emits[0]).toEqual(ContentListActions.cancelExistingCategoryEffects());
    }));
  });

  describe('checkListExists$', () => {
    it('should call the contentListManagementService and return if a list already exists', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(listManagementService, 'checkListExists').mockReturnValue(of(true));
      const subject = TestBed.inject(ContentListEffects);
      subject.checkListExists$.subscribe();

      // Act
      actions$ = hot('-a', {
        a: ContentListActions.checkListExists({
          categories: ['category_1'],
          description: 'description_123',
          parentId: 'parent_id_123',
          entityId: 'entity_id_123',
          requestId: 'request_id_123',
        }),
      }) as any;

      expect(subject.checkListExists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.checkListExistsComplete({
            exists: true,
            parentId: 'parent_id_123',
            categories: ['category_1'],
            description: 'description_123',
            entityId: 'entity_id_123',
            requestId: 'request_id_123',
          }),
        })
      );

      // Assert
      expect(listManagementService.checkListExists).toHaveBeenCalledWith(
        'description_123',
        ['category_1'],
        'parent_id_123',
        'entity_id_123'
      );
    });

    it('should dispatch an action to checkListExistsFailure when there has been error checking if the list exists', () => {
      const listManagementService = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(listManagementService, 'checkListExists').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: ContentListActions.checkListExists({
          categories: ['category_1'],
          description: 'description_123',
          parentId: 'parent_id_123',
        }),
      }) as any;

      expect(subject.checkListExists$).toBeObservable(
        hot('-a', {
          a: ContentListActions.checkListExistsFailure({
            parentId: 'parent_id_123',
            categories: ['category_1'],
            description: 'description_123',
          }),
        })
      );
    });
  });
});
