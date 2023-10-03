import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListsFacade } from './content-list-management.facade';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ContentListsFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentListsFacade);
    expect(subject).toBeTruthy();
  });

  it('categoriesUpdated should dispatch categoriesUpdated action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListsFacade);
    const categories = ['Electrical'];

    subject.categoriesUpdated(categories);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.categoriesUpdated({ categories: categories })
    );
  });

  it('selectedContentListUpdated should dispatch selectedContentListUpdated action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListsFacade);
    const contentList = { id: '1', description: 'test', hasChildren: true } as ContentList;

    subject.selectedContentListUpdated(contentList);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.selectedContentListUpdated({ selectedContentList: contentList })
    );
  });

  it('contentSubListsLoaded should dispatch loadContentSubLists action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListsFacade);
    const categories = ['Electrical'];
    const parentId = '1';

    subject.contentSubListsLoaded(categories, parentId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.loadContentSubLists({
        categories: categories,
        parentId: parentId,
      })
    );
  });

  it('contentListAdded should dispatch contentListAdded action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListsFacade);
    const contentList = { id: '1', description: 'test', hasChildren: true } as ContentList;
    const categories = ['Electrical'];

    subject.contentListAdded(categories, contentList);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.contentListAdded({
        categories: categories,
        contentList: contentList,
      })
    );
  });
});
