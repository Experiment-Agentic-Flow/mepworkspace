import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

describe('SearchFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<SearchPartialState>;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dSearchFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<SearchPartialState>;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    expect(searchFacade).toBeTruthy();
  });

  it('loadTreeData should dispatch a loadTreeData action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.loadTreeData();

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadTreeData());
  });

  it('loadMaterialSchedule should dispatch a loadMaterialSchedule action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.loadMaterialSchedule('id');

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadMaterialSchedule({ id: 'id' }));
  });

  it('toggleTreeView should dispatch a toggleTreeView action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.toggleTreeView(true);

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.toggleTreeView({ toggleTreeView: true }));
  });

  it('should dispatch an action to refresh toggleTreeView from state', () => {
    const storeMock = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

    const subject = TestBed.inject(Vendorweb3dSearchFacade);
    subject.resetToggleTreeView();

    expect(dispatchSpy).toHaveBeenCalledWith(SearchActions.resetToggleTreeView());
  });

  it('selectSchedule should dispatch a selectSchedule action', () => {
    const path = 'ABB\\Steel';
    const id = '34242';
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.selectSchedule(path, id);

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.selectSchedule({ selectedSchedule: { path, id } }));
  });

  describe('loadProducts', () => {
    it('loadProducts should dispatch a loadProducts action', () => {
      const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
      searchFacade.loadProducts(MOCK_SEARCH_KEY, MOCK_START_INDEX, MOCK_RECORD_COUNT);

      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadProducts({
          searchWords: MOCK_SEARCH_KEY,
          recordCount: MOCK_RECORD_COUNT,
          startIndex: MOCK_START_INDEX,
        })
      );
    });
  });

  describe('clearSearchResults', () => {
    it('should dispatch an action to clear search results from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(Vendorweb3dSearchFacade);

      subject.clearSearchResults();

      expect(dispatchSpy).toHaveBeenCalledWith(SearchActions.clearSearchResults());
    });
  });

  describe('setGridColumnCount', () => {
    it('should dispatch an action to set grid column count', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.setGridColumnCount(GRID_COLUMN_COUNT_THREE);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SearchActions.setGridColumnCount({ count: GRID_COLUMN_COUNT_THREE })
      );
    });

    it('should dispatch an action to set null grid column count', () => {
      searchFacade.setGridColumnCount(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setGridColumnCount({ count: null }));
    });
  });

  it('should dispatch addDownloads action', () => {
    const productFiles: ProductFile[] = [{ id: 1, fileName: 'file1', fileType: '', size: '60' }];
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.addDownloads(productFiles);
    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.addDownloads({ productFiles }));
  });

  it('should dispatch removeDownload action', () => {
    const productFileId = 1;
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.removeDownload(productFileId);
    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.removeDownload({ productFileId }));
  });

  it('should dispatch clearDownloadsList action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.clearDownloadsList();
    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearDownloadsList());
  });

  describe('setFilters', () => {
    it('should dispatch an action to set filters', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.setFilters(FILTER_INITIAL_STATE);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SearchActions.setFilters({ filters: FILTER_INITIAL_STATE }));
    });

    it('should dispatch an action to set null filters', () => {
      searchFacade.setFilters(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setFilters({ filters: null }));
    });
  });

  describe('setHideRouteFolderPopup', () => {
    it('should dispatch an action to set hide route folder popup', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.setHideRouteFolderPopup(true);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SearchActions.setHideRouteFolderPopup({ value: true }));
    });

    it('should dispatch an action to set null hide route folder popup', () => {
      searchFacade.setHideRouteFolderPopup(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setHideRouteFolderPopup({ value: null }));
    });
  });
});
