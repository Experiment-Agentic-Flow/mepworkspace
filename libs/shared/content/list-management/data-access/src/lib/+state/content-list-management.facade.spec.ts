import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListsFacade } from './content-list-management.facade';
import { ContentListManagementPartialState, ContentListManagementState } from './content-list-management.reducer';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListsFacade', () => {
  const initialState: ContentListManagementState = {
    contentLists: undefined,
    selectedContentList: undefined,
    categories: undefined,
    items: undefined,
  };

  const router: Router = {
    navigate: () => {},
  } as any;
  let store: MockStore<ContentListManagementPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListsFacade,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
      ],
    });

    store = TestBed.inject(Store) as MockStore<ContentListManagementPartialState>;
    spyOn(store, 'dispatch');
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
    const contentList = { id: '1', name: 'test', hasItems: true } as ContentList;

    subject.selectedContentListUpdated(contentList);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.selectedContentListUpdated({ selectedContentList: contentList })
    );
  });
});
