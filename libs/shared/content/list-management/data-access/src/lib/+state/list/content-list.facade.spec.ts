import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentListFacade } from './content-list.facade';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ContentListActions from './content-list.actions';

describe('ContentListFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentListFacade);
    expect(subject).toBeTruthy();
  });

  it('loadLists should dispatch loadLists action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const categories = ['Electrical'];
    const entityId = 'entity123';

    subject.loadLists(categories, entityId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListActions.loadLists({ categories: categories, entityId: entityId })
    );
  });

  it('listSelected should dispatch listSelected action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;

    subject.listSelected(list);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListActions.listSelected({ selectedList: list }));
  });

  it('listCollapsed should dispatch listCollapsed action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;

    subject.listCollapsed(list.id);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListActions.listCollapsed({ listId: list.id }));
  });

  it('listExpanded should dispatch listExpanded action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const listId = '1';

    subject.listExpanded(listId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListActions.listExpanded({ listId }));
  });

  it('listAdded should dispatch listAdded action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;
    const categories = ['Electrical'];

    subject.listAdded(categories, list);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListActions.listAdded({
        categories: categories,
        list: list,
      })
    );
  });

  it('listDeleted should dispatch listDeleted action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const listId = '1';

    subject.listDeleted(listId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListActions.listDeleted({ listId: listId }));
  });

  it('listMoved should dispatch listMoved action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const sourceListId = '1';
    const lowerBoundId = '2';
    const upperBoundId = '3';
    const destinationListId = '4';

    subject.listMoved(sourceListId, lowerBoundId, upperBoundId, destinationListId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListActions.listMoved({
        sourceListId: sourceListId,
        lowerBoundId: lowerBoundId,
        upperBoundId: upperBoundId,
        destinationListId: destinationListId,
      })
    );
  });

  it('listRenamed should dispatch listRenamed action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListFacade);
    const listId = '1';
    const newDescription = 'test';

    subject.listRenamed(listId, newDescription);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListActions.listRenamed({
        listId: listId,
        newDescription: newDescription,
      })
    );
  });

  describe('listAddedFailure$', () => {
    it(`should indicate error when action list added failure emitted`, () => {
      const subject = TestBed.inject(ContentListFacade);
      const emits = [];

      subject.listAddedFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ContentListActions.listAddedFailure());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('isListNotUnique$', () => {
    [ContentListActions.listAddedDuplicateNameFailure, ContentListActions.listRenamedDuplicateNameFailure].forEach(
      (action) => {
        it(`should indicate list is duplicate when action ${action().type} emitted`, () => {
          const subject = TestBed.inject(ContentListFacade);
          const emits = [];

          subject.isListNotUnique$.subscribe((emit) => emits.push(emit));

          // Act
          actions$.next(action());

          // Assert
          expect(emits.length).toEqual(1);
        });
      }
    );
  });
});
