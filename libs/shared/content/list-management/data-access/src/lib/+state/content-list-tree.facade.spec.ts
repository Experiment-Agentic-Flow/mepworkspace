import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListTreeFacade } from './content-list-tree.facade';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ContentListAction from './content-list-management.actions';

describe('ContentListTreeFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListTreeFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentListTreeFacade);
    expect(subject).toBeTruthy();
  });

  it('loadLists should dispatch loadLists action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const categories = ['Electrical'];

    subject.loadLists(categories);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.loadLists({ categories: categories }));
  });

  it('listSelected should dispatch listSelected action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;

    subject.listSelected(list);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.listSelected({ selectedList: list }));
  });

  it('listCollapsed should dispatch listCollapsed action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;

    subject.listCollapsed(list.id);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.listCollapsed({ listId: list.id }));
  });

  it('listExpanded should dispatch listExpanded action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const listId = '1';

    subject.listExpanded(listId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.listExpanded({ listId }));
  });

  it('listAdded should dispatch listAdded action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const list = { id: '1', description: 'test', hasChildren: true } as ContentList;
    const categories = ['Electrical'];

    subject.listAdded(categories, list);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.listAdded({
        categories: categories,
        list: list,
      })
    );
  });

  it('listDeleted should dispatch listDeleted action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const listId = '1';

    subject.listDeleted(listId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.listDeleted({ listId: listId }));
  });

  it('listMoved should dispatch listMoved action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const sourceListId = '1';
    const destinationListId = '2';

    subject.listMoved(sourceListId, destinationListId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.listMoved({
        sourceListId: sourceListId,
        destinationListId: destinationListId,
      })
    );
  });

  it('listRenamed should dispatch listRenamed action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(ContentListTreeFacade);
    const listId = '1';
    const newDescription = 'test';

    subject.listRenamed(listId, newDescription);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.listRenamed({
        listId: listId,
        newDescription: newDescription,
      })
    );
  });

  describe('listAddedFailure$', () => {
    it(`should indicate error when action list added failure emitted`, () => {
      const subject = TestBed.inject(ContentListTreeFacade);
      const emits = [];

      subject.listAddedFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(ContentListAction.listAddedFailure());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });
});
