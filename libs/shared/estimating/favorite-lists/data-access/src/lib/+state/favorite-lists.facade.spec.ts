import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsFacade } from './favorite-lists.facade';
import { FavoriteListsPartialState, FavoriteListsState } from './favorite-lists.reducer';

describe('FavoriteListsFacade', () => {
  const initialState: FavoriteListsState = {
    activeIndustry: undefined,
  };

  const router: Router = {
    navigate: () => {},
  } as any;
  let store: MockStore<FavoriteListsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FavoriteListsFacade, provideMockStore({ initialState }), { provide: Router, useFactory: () => router }],
    });

    store = TestBed.inject(Store) as MockStore<FavoriteListsPartialState>;
    spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(FavoriteListsFacade);
    expect(subject).toBeTruthy();
  });

  it('industrySelected should dispatch industrySelected action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);
    const selectedIndustry = 'Mechanical';

    subject.industrySelected(selectedIndustry);

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.industrySelected({ industry: selectedIndustry }));
  });

  it('industrySelected should dispatch industrySelected action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    subject.clearState();

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.clearState());
  });
});
