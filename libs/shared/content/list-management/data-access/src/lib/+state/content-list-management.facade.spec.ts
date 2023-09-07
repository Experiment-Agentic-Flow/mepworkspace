import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementFacade } from './content-list-management.facade';
import { ContentListManagementPartialState, ContentListManagementState } from './content-list-management.reducer';

describe('ContentListManagementFacade', () => {
  const initialState: ContentListManagementState = {
    contentListTreeItems: undefined,
    categories: undefined,
  };

  const router: Router = {
    navigate: () => {},
  } as any;
  let store: MockStore<ContentListManagementPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListManagementFacade,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
      ],
    });

    store = TestBed.inject(Store) as MockStore<ContentListManagementPartialState>;
    spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentListManagementFacade);
    expect(subject).toBeTruthy();
  });

  it('categoriesUpdated should dispatch categoriesUpdated action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListManagementFacade);
    const categories = [{ id: 'electricalId', name: 'Electrical' }];

    subject.categoriesUpdated(categories);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.categoriesUpdated({ categories: categories })
    );
  });
});
