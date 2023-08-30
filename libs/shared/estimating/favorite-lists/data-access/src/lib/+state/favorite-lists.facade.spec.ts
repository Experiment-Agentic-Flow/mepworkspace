import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsFacade } from './favorite-lists.facade';
import { FavoriteListsPartialState, FavoriteListsState } from './favorite-lists.reducer';
import { FavoritesFolder } from '../models/favorites-folder';

describe('FavoriteListsFacade', () => {
  const initialState: FavoriteListsState = {
    activeIndustry: undefined,
    folders: [],
    expandedFoldersKeys : [],
    selectedFolders: {},
    isSpinnerVisible: false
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

  it('clearState should dispatch clearState action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    subject.clearState();

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.clearState());
  });

  it('loadFolders should dispatch loadFolders action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    subject.loadFolders('activeIndustry');

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.loadFolders({activeIndustry: 'activeIndustry'}));
  });

  it('addExpandedFolderKey should dispatch addExpandedFolderKey action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    subject.addExpandedFolderKey('x');

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.addExpandedFolderKey({folderKey: 'x'}));
  });

  it('removeExpandedFolderKey should dispatch removeExpandedFolderKey action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    subject.removeExpandedFolderKey('x');

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.removeExpandedFolderKey({folderKey: 'x'}));
  });

  it('selectedFolderChanged should dispatch a selectFolder action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FavoriteListsFacade);

    const favoritesFolder: FavoritesFolder = {
      id: '1',
      folderName : 'folderMech',
      parentId: null,
      path: null,
      hasItems: false
    };
    const activeIndustry = 'activeIndustry';

    subject.selectedFolderChanged(favoritesFolder, activeIndustry);

    expect(storeMock.dispatch).toHaveBeenCalledWith(FavoriteListsActions.selectFolder({selectedFolder: favoritesFolder, activeIndustry: activeIndustry}));
  });

});
